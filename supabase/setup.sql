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
insert into kick.items values
('kit:0','Home Classic',1,false),
('boots:0','Midnight Leather',1,true),
('hair:0','Home Crop',2,false),
('kit:1','Lagoon Stripes',2,true),
('boots:1','Forest Flash',3,false),
('hair:1','Lagoon Fade',3,true),
('kit:2','Midnight Hoops',4,false),
('boots:2','Glacier Pace',4,true),
('hair:2','Midnight Quiff',5,false),
('kit:3','Solar Sash',5,true),
('boots:3','Lagoon Sprint',6,false),
('hair:3','Solar Curls',6,true),
('kit:4','Glacier Checks',7,false),
('boots:4','Dream Claw',7,true),
('hair:4','Glacier Mohawk',8,false),
('kit:5','Comet Split',8,true),
('boots:5','Solar Bolt',9,false),
('hair:5','Comet Braids',9,true),
('kit:6','Dream Chevron',10,false),
('boots:6','Nova Wing',10,true),
('hair:6','Dream High top',11,false),
('kit:7','Phoenix Pinstripe',11,true),
('boots:7','Comet Turbo',12,false),
('hair:7','Phoenix Mullet',12,true),
('kit:8','Nova Diamond',13,false),
('boots:8','Home Flare',13,true),
('hair:8','Nova Twin peaks',14,false),
('kit:9','Forest Eclipse',14,true),
('boots:9','Phoenix Apex',15,false),
('hair:9','Forest Crest',15,true),
('kit:10','Voltage Sash',16,false),
('boots:10','Alpine Sprint',16,true),
('hair:10','Voltage Curls',17,false),
('kit:11','Dusk Checks',17,true),
('boots:11','Tide Claw',18,false),
('hair:11','Dusk Mohawk',18,true),
('kit:12','Alpine Split',19,false),
('boots:12','Orbit Bolt',19,true),
('hair:12','Alpine Braids',20,false),
('kit:13','Zenith Chevron',20,true),
('boots:13','Dusk Wing',21,false),
('hair:13','Zenith High top',21,true),
('kit:14','Orbit Pinstripe',22,false),
('boots:14','Coast Turbo',22,true),
('hair:14','Orbit Mullet',23,false),
('kit:15','Orchid Diamond',23,true),
('boots:15','Zenith Flare',24,false),
('hair:15','Orchid Twin peaks',24,true),
('kit:16','Coast Eclipse',25,false),
('boots:16','Ember Apex',25,true),
('hair:16','Coast Crest',26,false),
('kit:17','Cherry Classic',26,true),
('boots:17','Orchid Leather',27,false),
('hair:17','Cherry Crop',27,true),
('kit:18','Ember Stripes',28,false),
('boots:18','Voltage Flash',28,true),
('hair:18','Ember Fade',29,false),
('kit:19','Tide Hoops',29,true),
('boots:19','Cherry Pace',30,false),
('hair:19','Tide Quiff',30,true),
('kit:20','Phoenix Chevron',31,false),
('boots:20','Forest Wing',31,true),
('hair:20','Phoenix High top',32,false),
('kit:21','Midnight Pinstripe',32,true),
('boots:21','Home Turbo',33,false),
('hair:21','Midnight Mullet',33,true),
('kit:22','Forest Diamond',34,false),
('boots:22','Lagoon Flare',34,true),
('hair:22','Forest Twin peaks',35,false),
('kit:23','Glacier Eclipse',35,true),
('boots:23','Midnight Apex',36,false),
('hair:23','Glacier Crest',36,true),
('kit:24','Lagoon Classic',37,false),
('boots:24','Solar Leather',37,true),
('hair:24','Lagoon Crop',38,false),
('kit:25','Dream Stripes',38,true),
('boots:25','Glacier Flash',39,false),
('hair:25','Dream Fade',39,true),
('kit:26','Solar Hoops',40,false),
('boots:26','Comet Pace',40,true),
('hair:26','Solar Quiff',41,false),
('kit:27','Nova Sash',41,true),
('boots:27','Dream Sprint',42,false),
('hair:27','Nova Curls',42,true),
('kit:28','Comet Checks',43,false),
('boots:28','Phoenix Claw',43,true),
('hair:28','Comet Mohawk',44,false),
('kit:29','Home Split',44,true),
('boots:29','Nova Bolt',45,false),
('hair:29','Home Braids',45,true),
('kit:30','Cherry Eclipse',46,false),
('boots:30','Tide Apex',46,true),
('hair:30','Cherry Crest',47,false),
('kit:31','Alpine Classic',47,true),
('boots:31','Voltage Leather',48,false),
('hair:31','Alpine Crop',48,true),
('kit:32','Tide Stripes',49,false),
('boots:32','Dusk Flash',49,true),
('hair:32','Tide Fade',50,false),
('kit:33','Orbit Hoops',50,true),
('boots:33','Alpine Pace',51,false),
('hair:33','Orbit Quiff',51,true),
('kit:34','Dusk Sash',52,false),
('boots:34','Zenith Sprint',52,true),
('hair:34','Dusk Curls',53,false),
('kit:35','Coast Checks',53,true),
('boots:35','Orbit Claw',54,false),
('hair:35','Coast Mohawk',54,true),
('kit:36','Zenith Split',55,false),
('boots:36','Orchid Bolt',55,true),
('hair:36','Zenith Braids',56,false),
('kit:37','Ember Chevron',56,true),
('boots:37','Coast Wing',57,false),
('hair:37','Ember High top',57,true),
('kit:38','Orchid Pinstripe',58,false),
('boots:38','Cherry Turbo',58,true),
('hair:38','Orchid Mullet',59,false),
('kit:39','Voltage Diamond',59,true),
('boots:39','Ember Flare',60,false),
('hair:39','Voltage Twin peaks',60,true),
('kit:40','Nova Hoops',61,false),
('boots:40','Home Pace',61,true),
('hair:40','Nova Quiff',62,false),
('kit:41','Forest Sash',62,true),
('boots:41','Phoenix Sprint',63,false),
('hair:41','Forest Curls',63,true),
('kit:42','Home Checks',64,false),
('boots:42','Midnight Claw',64,true),
('hair:42','Home Mohawk',65,false),
('kit:43','Lagoon Split',65,true),
('boots:43','Forest Bolt',66,false),
('hair:43','Lagoon Braids',66,true),
('kit:44','Midnight Chevron',67,false),
('boots:44','Glacier Wing',67,true),
('hair:44','Midnight High top',68,false),
('kit:45','Solar Pinstripe',68,true),
('boots:45','Lagoon Turbo',69,false),
('hair:45','Solar Mullet',69,true),
('kit:46','Glacier Diamond',70,false),
('boots:46','Dream Flare',70,true),
('hair:46','Glacier Twin peaks',71,false),
('kit:47','Comet Eclipse',71,true),
('boots:47','Solar Apex',72,false),
('hair:47','Comet Crest',72,true),
('kit:48','Dream Classic',73,false),
('boots:48','Nova Leather',73,true),
('hair:48','Dream Crop',74,false),
('kit:49','Phoenix Stripes',74,true),
('boots:49','Comet Flash',75,false),
('hair:49','Phoenix Fade',75,true),
('kit:50','Ember Split',76,false),
('boots:50','Voltage Bolt',76,true),
('hair:50','Ember Braids',77,false),
('kit:51','Tide Chevron',77,true),
('boots:51','Cherry Wing',78,false),
('hair:51','Tide High top',78,true),
('kit:52','Voltage Pinstripe',79,false),
('boots:52','Alpine Turbo',79,true),
('hair:52','Voltage Mullet',80,false),
('kit:53','Dusk Diamond',80,true),
('boots:53','Tide Flare',81,false),
('hair:53','Dusk Twin peaks',81,true),
('kit:54','Alpine Eclipse',82,false),
('boots:54','Orbit Apex',82,true),
('hair:54','Alpine Crest',83,false),
('kit:55','Zenith Classic',83,true),
('boots:55','Dusk Leather',84,false),
('hair:55','Zenith Crop',84,true),
('kit:56','Orbit Stripes',85,false),
('boots:56','Coast Flash',85,true),
('hair:56','Orbit Fade',86,false),
('kit:57','Orchid Hoops',86,true),
('boots:57','Zenith Pace',87,false),
('hair:57','Orchid Quiff',87,true),
('kit:58','Coast Sash',88,false),
('boots:58','Ember Sprint',88,true),
('hair:58','Coast Curls',89,false),
('kit:59','Cherry Checks',89,true),
('boots:59','Orchid Claw',90,false),
('hair:59','Cherry Mohawk',90,true),
('kit:60','Comet Diamond',91,false),
('boots:60','Phoenix Flare',91,true),
('hair:60','Comet Twin peaks',92,false),
('kit:61','Home Eclipse',92,true),
('boots:61','Nova Apex',93,false),
('hair:61','Home Crest',93,true),
('kit:62','Phoenix Classic',94,false),
('boots:62','Forest Leather',94,true),
('hair:62','Phoenix Crop',95,false),
('kit:63','Midnight Stripes',95,true),
('boots:63','Home Flash',96,false),
('hair:63','Midnight Fade',96,true),
('kit:64','Forest Hoops',97,false),
('boots:64','Lagoon Pace',97,true),
('hair:64','Forest Quiff',98,false),
('kit:65','Glacier Sash',98,true),
('boots:65','Midnight Sprint',99,false),
('hair:65','Glacier Curls',99,true),
('kit:66','Lagoon Checks',100,false),
('boots:66','Solar Claw',100,true),
('hair:98','Academy cut',1,false),
('boots:98','Academy boots',1,false),
('hair:99','Golden crest',101,false),
('num:1','Jersey 1',12,false),
('num:2','Jersey 2',11,false),
('num:3','Jersey 3',11,false),
('num:4','Jersey 4',11,false),
('num:5','Jersey 5',11,false),
('num:6','Jersey 6',11,false),
('num:7','Jersey 7',15,false),
('num:8','Jersey 8',12,false),
('num:9','Jersey 9',14,false),
('num:10','Jersey 10',15,false),
('num:11','Jersey 11',13,false),
('num:12','Jersey 12',10,false),
('num:13','Jersey 13',10,false),
('num:14','Jersey 14',10,false),
('num:15','Jersey 15',10,false),
('num:16','Jersey 16',9,false),
('num:17','Jersey 17',9,false),
('num:18','Jersey 18',9,false),
('num:19','Jersey 19',9,false),
('num:20','Jersey 20',9,false),
('num:21','Jersey 21',9,false),
('num:22','Jersey 22',9,false),
('num:23','Jersey 23',9,false),
('num:24','Jersey 24',9,false),
('num:25','Jersey 25',8,false),
('num:26','Jersey 26',8,false),
('num:27','Jersey 27',8,false),
('num:28','Jersey 28',8,false),
('num:29','Jersey 29',8,false),
('num:30','Jersey 30',8,false),
('num:31','Jersey 31',8,false),
('num:32','Jersey 32',8,false),
('num:33','Jersey 33',8,false),
('num:34','Jersey 34',8,false),
('num:35','Jersey 35',7,false),
('num:36','Jersey 36',7,false),
('num:37','Jersey 37',7,false),
('num:38','Jersey 38',7,false),
('num:39','Jersey 39',7,false),
('num:40','Jersey 40',7,false),
('num:41','Jersey 41',7,false),
('num:42','Jersey 42',7,false),
('num:43','Jersey 43',7,false),
('num:44','Jersey 44',7,false),
('num:45','Jersey 45',1,false),
('num:46','Jersey 46',1,false),
('num:47','Jersey 47',1,false),
('num:48','Jersey 48',1,false),
('num:49','Jersey 49',1,false),
('num:50','Jersey 50',6,false),
('num:51','Jersey 51',6,false),
('num:52','Jersey 52',6,false),
('num:53','Jersey 53',6,false),
('num:54','Jersey 54',6,false),
('num:55','Jersey 55',6,false),
('num:56','Jersey 56',6,false),
('num:57','Jersey 57',6,false),
('num:58','Jersey 58',6,false),
('num:59','Jersey 59',6,false),
('num:60','Jersey 60',5,false),
('num:61','Jersey 61',5,false),
('num:62','Jersey 62',5,false),
('num:63','Jersey 63',5,false),
('num:64','Jersey 64',5,false),
('num:65','Jersey 65',5,false),
('num:66','Jersey 66',5,false),
('num:67','Jersey 67',5,false),
('num:68','Jersey 68',5,false),
('num:69','Jersey 69',5,false),
('num:70','Jersey 70',4,false),
('num:71','Jersey 71',4,false),
('num:72','Jersey 72',4,false),
('num:73','Jersey 73',4,false),
('num:74','Jersey 74',4,false),
('num:75','Jersey 75',4,false),
('num:76','Jersey 76',4,false),
('num:77','Jersey 77',4,false),
('num:78','Jersey 78',4,false),
('num:79','Jersey 79',4,false),
('num:80','Jersey 80',3,false),
('num:81','Jersey 81',3,false),
('num:82','Jersey 82',3,false),
('num:83','Jersey 83',3,false),
('num:84','Jersey 84',3,false),
('num:85','Jersey 85',3,false),
('num:86','Jersey 86',3,false),
('num:87','Jersey 87',3,false),
('num:88','Jersey 88',3,false),
('num:89','Jersey 89',3,false),
('num:90','Jersey 90',2,false),
('num:91','Jersey 91',2,false),
('num:92','Jersey 92',2,false),
('num:93','Jersey 93',2,false),
('num:94','Jersey 94',2,false),
('num:95','Jersey 95',2,false),
('num:96','Jersey 96',2,false),
('num:97','Jersey 97',2,false),
('num:98','Jersey 98',2,false),
('num:99','Jersey 99',2,false) on conflict(id) do update set title=excluded.title,min_level=excluded.min_level,premium=excluded.premium;
insert into kick.sheets values('2026-12-26','[{"groups":[["Andrés Iniesta","Xavi","Iker Casillas","David Villa","Sergio Ramos","Fernando Torres","Carles Puyol","Gerard Piqué","Sergio Busquets","Xabi Alonso"],["Cesc Fàbregas","David Silva","Pedro Rodríguez","Pepe Reina","Víctor Valdés","Juan Mata"],["Jesús Navas","Fernando Llorente","Javi Martínez","Joan Capdevila"],["Álvaro Arbeloa","Raúl Albiol"],["Carlos Marchena"]]},{"groups":[["Germany","Belgium","Qatar","Saudi Arabia","Uruguay","Mexico","Canada","Wales","Ghana","Denmark","Costa Rica","Iran"],["Serbia","Egypt","Iceland","Tunisia","Panama","Cameroon","Ecuador"],["South Korea","Nigeria","Australia","Senegal"],["Poland","Morocco"],["Peru"]]},{"groups":[["Boca Juniors","River Plate","Flamengo","Palmeiras","Santos","Fluminense","São Paulo","Botafogo","Corinthians","Independiente","Peñarol","Grêmio"],["Atlético Mineiro","Nacional","Estudiantes","Racing Club","Internacional","Cruzeiro","Atlético Nacional","Vasco da Gama"],["Colo-Colo","San Lorenzo","Olimpia","Vélez Sarsfield"],["Argentinos Juniors","LDU Quito"],["Once Caldas"]]},{"groups":[["Steven Gerrard","Erling Haaland","Rodri","Kevin De Bruyne","Paolo Maldini","Kaká","Andrea Pirlo","Andriy Shevchenko","Xabi Alonso","Jerzy Dudek","Romelu Lukaku","Jack Grealish","Phil Foden","Hernán Crespo","Ederson","Bernardo Silva","John Stones","İlkay Gündoğan","Lautaro Martínez","Jamie Carragher","André Onana","Rúben Dias","Alessandro Nesta","Cafu"],["Clarence Seedorf","Gennaro Gattuso","Dida","Kyle Walker","Edin Džeko","Nicolò Barella","Nathan Aké","Vladimír Šmicer","Jaap Stam","Alessandro Bastoni","Hakan Çalhanoğlu","Manuel Akanji","Denzel Dumfries","Marcelo Brozović","John Arne Riise","Luis García","Djibril Cissé"],["Dietmar Hamann","Sami Hyypiä","Harry Kewell","Milan Baroš","Federico Dimarco","Rui Costa","Henrikh Mkhitaryan","Matteo Darmian","Francesco Acerbi","Djimi Traoré"],["Robin Gosens","Serginho","Steve Finnan","Jon Dahl Tomasson","Danilo D’Ambrosio"],["Raoul Bellanova"]]},{"groups":[["Spain","England","United States","Australia","Germany","France","Brazil","Japan","Sweden","Netherlands","New Zealand","Canada","Argentina","Italy"],["Portugal","Norway","Nigeria","Colombia","Jamaica","Morocco","Denmark","Switzerland","China"],["South Korea","South Africa","Republic of Ireland","Zambia","Philippines"],["Vietnam","Costa Rica","Panama"],["Haiti"]]},{"groups":[["Sevilla","Manchester United","Chelsea","Atlético Madrid","Tottenham Hotspur","Atalanta","Liverpool","Villarreal","Inter Milan","Juventus","Porto","Eintracht Frankfurt"],["Real Madrid","Ajax","Bayern Munich","Napoli","Bayer Leverkusen","Valencia","Galatasaray","Shakhtar Donetsk","Parma"],["PSV Eindhoven","Feyenoord","Zenit Saint Petersburg","Schalke 04","Borussia Mönchengladbach"],["CSKA Moscow","Anderlecht","Ipswich Town"],["IFK Göteborg"]]},{"groups":[["Luis Suárez","Vincent Kompany","Philippe Coutinho","Yaya Touré","David Silva","Raheem Sterling","Joe Hart","Jordan Henderson","Álvaro Negredo","Edin Džeko","Fernandinho","James Milner"],["Samir Nasri","Pablo Zabaleta","Martin Škrtel","Simon Mignolet","Jesús Navas","Aleksandar Kolarov","Joleon Lescott","Lucas Leiva"],["Glen Johnson","Mamadou Sakho","Iago Aspas","Joe Allen"],["Victor Moses","Javi García"],["Aly Cissokho"]]}]') on conflict do nothing;
commit;
