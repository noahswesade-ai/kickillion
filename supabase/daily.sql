-- Run after setup.sql. No keys required. Only the deployed Vienna edition can be imported.
begin;
create extension if not exists pg_cron;
create extension if not exists http with schema extensions;

create or replace function kick.daily_groups(doc jsonb, d date)
returns jsonb language plpgsql stable set search_path='' as $$
declare c jsonb; g jsonb; a jsonb; n int; unique_n int; sizes int[]; result jsonb:='[]'; prompts text[]:='{}'; k text;
begin
 if doc->>'date' is distinct from to_char(d,'YYYY-MM-DD') or
    jsonb_array_length(doc->'cards') is distinct from 7 then raise exception 'Wrong edition or card count'; end if;
 for c in select value from jsonb_array_elements(doc->'cards') loop
  foreach k in array array['prompt','note','kind'] loop
   if jsonb_typeof(c->k) is distinct from 'string' or (c->>k) ~ '^[[:space:]]*$|[<>]' then raise exception 'Invalid card text'; end if;
  end loop;
  if c->>'prompt'=any(prompts) then raise exception 'Repeated prompt'; end if;
  prompts:=array_append(prompts,c->>'prompt');
  if jsonb_array_length(c->'groups') is distinct from 5 then raise exception 'Invalid groups'; end if;
  sizes:='{}';
  for g in select value from jsonb_array_elements(c->'groups') loop
   sizes:=array_append(sizes,jsonb_array_length(g));
   for a in select value from jsonb_array_elements(g) loop
    if jsonb_typeof(a)<>'string' or (a#>>'{}') ~ '^[[:space:]]*$|[<>]' then raise exception 'Invalid name'; end if;
   end loop;
  end loop;
  select count(*),count(distinct lower(regexp_replace(v,'^[[:space:]]+|[[:space:]]+$','','g')))
    into n,unique_n from jsonb_array_elements(c->'groups') t(gr) cross join lateral jsonb_array_elements_text(gr) x(v);
  if n<20 or unique_n<>n or sizes[2:5]<>array[n*30/100,n*18/100,n/10,1] then raise exception 'Invalid names or tier counts'; end if;
  for k,g in select key,value from jsonb_each(c->'aliases') loop
   if not exists(select from jsonb_array_elements(c->'groups') t(gr) where gr ? k) then raise exception 'Unknown alias owner'; end if;
   for a in select value from jsonb_array_elements(g) loop
    if jsonb_typeof(a)<>'string' or (a#>>'{}') ~ '^[[:space:]]*$|[<>]' then raise exception 'Invalid alias'; end if;
   end loop;
  end loop;
  result:=result||jsonb_build_array(jsonb_build_object('groups',c->'groups'));
 end loop;
 return result;
end $$;

create or replace function kick.sync_daily()
returns date language plpgsql security invoker set search_path='' as $$
declare d date:=(clock_timestamp() at time zone 'Europe/Vienna')::date; response record; groups_doc jsonb;
begin
 select status,content into strict response from extensions.http_get('https://kickillion.io/'||to_char(d,'YYYY-MM-DD')||'.json');
 if response.status is distinct from 200 then raise exception 'Edition % unavailable (HTTP %)',d,response.status; end if;
 groups_doc:=kick.daily_groups(response.content::jsonb,d);
 insert into kick.sheets(day,cards) values(d,groups_doc) on conflict(day) do nothing;
 if not exists(select from kick.sheets where day=d and cards=groups_doc) then raise exception 'Frozen edition % differs from live feed',d; end if;
 return d;
end $$;
revoke all on function kick.sync_daily(),kick.daily_groups(jsonb,date) from public,anon,authenticated;

-- Poll at midnight and retry missing releases. Recheck the frozen edition hourly.
select cron.schedule('kickillion-daily-xp','* * * * *',$job$
do $tick$
declare local_now timestamp:=clock_timestamp() at time zone 'Europe/Vienna';
begin
 if extract(minute from local_now)=0 or not exists(select from kick.sheets where day=local_now::date) then
  perform kick.sync_daily();
 end if;
end $tick$;
$job$);
select kick.sync_daily();
commit;
