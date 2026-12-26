-- Supabase SQL Editor only. Select ONE statement at a time.
-- Replace player@example.com and the reason. Uncomment only the desired action.
select u.id,u.email,p.xp,p.premium,p.banned,p.gifts,p.outfit,p.hits
from auth.users u left join kick.players p on p.uid=u.id
where lower(u.email)='player@example.com';

-- select kick.admin('player@example.com','premium','true','Lifetime giveaway');
-- select kick.admin('player@example.com','premium','false','Revoke complimentary access');
-- select kick.admin('player@example.com','add_xp','500','Event prize');
-- select kick.admin('player@example.com','set_xp','60885','Level 100 test');
-- select kick.admin('player@example.com','set_xp','0','Reset XP only');
-- select kick.admin('player@example.com','gift','hair:99','Golden hair prize');
-- select kick.admin('player@example.com','gift','num:10','Jersey giveaway');
-- select kick.admin('player@example.com','revoke','hair:99','Correct mistaken gift');
-- select kick.admin('player@example.com','ban','true','Account suspended for abuse');
-- select kick.admin('player@example.com','ban','false','Appeal accepted');
-- select kick.admin('player@example.com','reset_outfit','default','Remove inappropriate name');

-- Catalogue. Level 101 denotes achievement-only.
select * from kick.items order by min_level,id;
-- XP thresholds
select n as level,(n-1)*(125+5*(n-2)) as total_xp from generate_series(1,100) n;
-- Admin actions
select * from kick.audit order by changed_at desc limit 50;
-- Award history
select c.day,c.xp from kick.claims c join auth.users u on u.id=c.uid
where lower(u.email)='player@example.com' order by c.day desc;
