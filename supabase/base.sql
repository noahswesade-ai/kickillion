begin;
create schema if not exists kick;
revoke all on schema kick from public, anon, authenticated;
create table if not exists kick.players(
 uid uuid primary key references auth.users(id) on delete cascade,
 xp int not null default 0 check(xp between 0 and 60885),
 premium boolean not null default false, banned boolean not null default false,
 gifts text[] not null default '{}', hits int not null default 0,
 outfit jsonb not null default '{}');
create table if not exists kick.items(id text primary key, title text, min_level int, premium boolean);
create table if not exists kick.sheets(day date primary key, cards jsonb not null check(jsonb_array_length(cards)=7));
create table if not exists kick.claims(uid uuid references kick.players on delete cascade, day date, xp int, primary key(uid,day));
create table if not exists kick.audit(uid uuid, changed_at timestamptz default now(), operation text, val text, reason text);
revoke all on all tables in schema kick from public,anon,authenticated;

create or replace function kick.admin(email_address text, op text, val text, reason text)
returns kick.players language plpgsql security invoker set search_path='' as $$
declare u uuid; p kick.players;
begin
 if nullif(trim(reason),'') is null or val is null then raise exception 'Supply a value and reason'; end if;
 select id into strict u from auth.users where lower(email)=lower(trim(email_address));
 insert into kick.players(uid) values(u) on conflict do nothing;
 select * into p from kick.players where uid=u for update;
 case op
 when 'premium' then p.premium:=val::boolean;
 when 'ban' then p.banned:=val::boolean;
 when 'add_xp' then
 if val::numeric<0 or val !~ '^[0-9]+$' then raise exception 'Expected positive XP'; end if;
 p.xp:=least(60885,p.xp+val::numeric);
 when 'set_xp' then p.xp:=val::int;
 when 'gift' then
 if not exists(select from kick.items where id=val) then raise exception 'Unknown cosmetic';end if;
 if not val=any(p.gifts) then p.gifts:=array_append(p.gifts,val);end if;
 when 'revoke' then p.gifts:=array_remove(p.gifts,val);
 when 'reset_outfit' then p.outfit:='{}';
 else raise exception 'Unknown operation';end case;
 update kick.players set premium=p.premium,banned=p.banned,xp=p.xp,gifts=p.gifts,outfit=p.outfit where uid=u;
 insert into kick.audit(uid,operation,val,reason) values(u,op,val,reason);
 return p;
end $$;
revoke all on function kick.admin(text,text,text,text) from public,anon,authenticated;

create or replace function public.kick_career(loadout jsonb default null, answers jsonb default null, played date default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); p kick.players; cards jsonb; i int; tier int; earned int:=100; hits_new int:=0; correct int:=0; l int; k text; item text;
begin
 if u is null then raise exception 'Sign in required';end if;
 insert into kick.players(uid) values(u) on conflict do nothing;
 select * into p from kick.players where uid=u for update;
 if p.banned then return '{"banned":true}'::jsonb;end if;
 if answers is not null then
 if played is distinct from (now() at time zone 'Europe/Vienna')::date or jsonb_array_length(answers)<>7 then raise exception 'Invalid daily';end if;
 select s.cards into strict cards from kick.sheets s where s.day=played;
 if not exists(select from kick.claims c where c.uid=u and c.day=played) then
 for i in 0..6 loop
 if answers->i='null'::jsonb then continue;end if;
 if jsonb_typeof(answers->i)<>'string' then raise exception 'Expected name';end if;
 select ord::int into strict tier from jsonb_array_elements(cards->i->'groups') with ordinality as t(g,ord) where g ? (answers->>i);
 earned:=earned+(array[5,10,20,35,60])[tier];correct:=correct+1;
 if tier=5 then hits_new:=hits_new+1;end if;
 end loop;
 if correct=7 then earned:=earned+25;end if;
 if p.premium then earned:=round(earned*1.5);end if;
 earned:=least(60885-p.xp,earned);
 insert into kick.claims values(u,played,earned);
 p.xp:=p.xp+earned;p.hits:=p.hits+hits_new;
 update kick.players set xp=p.xp,hits=p.hits where uid=u;
 end if;
 end if;
 if loadout is not null then
 if jsonb_typeof(loadout)<>'object' or not (loadout ?& array['kit','hair','boots','num','name','country']) or jsonb_strip_nulls(loadout)<>loadout
 or (loadout->>'name') !~ '^[A-Z]{2,12}$' or (loadout->>'name') ~ 'FUCK|SHIT|BITCH|CUNT|NAZI|NIGG|FAGG|HITLER'
 or (loadout->>'country') !~ '^([A-Z]{2})?$' then raise exception 'Invalid outfit';end if;
 select max(n) into l from generate_series(1,100) n where (n-1)*(125+5*(n-2))<=p.xp;
 foreach k in array array['kit','hair','boots','num'] loop
 item:=k||':'||(loadout->>k);
 if jsonb_typeof(loadout->k)<>'number' or not exists(select from kick.items a where a.id=item and
 (item=any(p.gifts) or (a.min_level<=l and (not a.premium or p.premium)) or (item='hair:99' and p.hits>=5))) then raise exception 'Unavailable item';end if;
 end loop;
 p.outfit:=jsonb_build_object('kit',loadout->'kit','boots',loadout->'boots','hair',loadout->'hair','num',loadout->'num','name',loadout->>'name','country',loadout->>'country');
 update kick.players set outfit=p.outfit where uid=u;
 end if;
 return to_jsonb(p);
end $$;
revoke all on function public.kick_career(jsonb,jsonb,date) from public,anon,authenticated;
grant execute on function public.kick_career(jsonb,jsonb,date) to authenticated;
