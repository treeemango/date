-- Analytics views
create or replace view user_activity_summary as
select
  date_trunc('day', created_at) as activity_day,
  count(distinct user_id) as active_users
from user_activity_logs
group by 1
order by 1 desc;

create or replace view revenue_summary as
select
  date_trunc('day', sg.created_at) as revenue_day,
  sum(gt.price_credits) as total_credits_spent,
  count(*) as gifts_sent
from sent_gifts sg
join gift_types gt on gt.id = sg.gift_type_id
group by 1
order by 1 desc;

create or replace view engagement_metrics as
select
  d.activity_day,
  coalesce(l.likes_sent, 0) as likes_sent,
  coalesce(m.matches_created, 0) as matches_created,
  coalesce(msg.messages_sent, 0) as messages_sent
from (
  select date_trunc('day', created_at) as activity_day from likes
  union
  select date_trunc('day', created_at) as activity_day from matches
  union
  select date_trunc('day', created_at) as activity_day from messages
) d
left join (
  select date_trunc('day', created_at) as activity_day, count(*) as likes_sent
  from likes group by 1
) l on l.activity_day = d.activity_day
left join (
  select date_trunc('day', created_at) as activity_day, count(*) as matches_created
  from matches group by 1
) m on m.activity_day = d.activity_day
left join (
  select date_trunc('day', created_at) as activity_day, count(*) as messages_sent
  from messages group by 1
) msg on msg.activity_day = d.activity_day
order by d.activity_day desc;

create or replace view geographic_distribution as
select
  round(st_y(location::geometry)::numeric, 1) as lat_bucket,
  round(st_x(location::geometry)::numeric, 1) as lng_bucket,
  count(*) as users_count
from profiles
where location is not null
group by 1, 2
order by users_count desc;

create or replace view user_match_success_rate as
select
  p.user_id,
  p.first_name,
  coalesce(ls.likes_sent, 0) as likes_sent,
  coalesce(mc.matches_count, 0) as matches_count,
  case when coalesce(ls.likes_sent, 0) = 0 then 0
       else round((mc.matches_count::numeric / ls.likes_sent::numeric) * 100, 2)
  end as success_rate
from profiles p
left join (
  select from_user_id, count(*) as likes_sent
  from likes
  where is_like = true
  group by 1
) ls on ls.from_user_id = p.user_id
left join (
  select user1_id as user_id, count(*) as matches_count
  from matches
  group by 1
  union all
  select user2_id as user_id, count(*) as matches_count
  from matches
  group by 1
) mc on mc.user_id = p.user_id;

create or replace view popular_gifts_view as
select
  gt.id as gift_type_id,
  gt.name,
  count(*) as total_sent,
  sum(gt.price_credits) as total_credits
from sent_gifts sg
join gift_types gt on gt.id = sg.gift_type_id
group by 1, 2
order by total_sent desc;
