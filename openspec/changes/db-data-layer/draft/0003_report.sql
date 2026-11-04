-- Read API: plain views, easy to open in pgAdmin/DBeaver. Owned by classplay_owner, so FORCE RLS still filters by school.
set role classplay_owner;

create view report.active_events as
select e.* from app.events e
where not exists (
  select 1 from app.events o
  where o.type = 'override.applied' and o.session_id = e.session_id
    and o.payload->'target'->>'deviceId' = e.device_id and (o.payload->'target'->>'seq')::bigint = e.seq);

create view report.team_totals as
select s.class_id, e.session_id, t.id as team_id, t.name as team_name,
       sum((e.payload->>'points')::int) as points
from report.active_events e
join app.class_sessions s on s.id = e.session_id
join app.teams t on t.id = (e.payload->>'teamId')::uuid
where e.type = 'points.awarded'
group by 1, 2, 3, 4;

create view report.student_calls as
select st.class_id, st.id as student_id, st.display_name,
       count(e.id) filter (where e.type = 'draw.made') as times_called,
       max(e.occurred_at) filter (where e.type = 'draw.made') as last_called_at
from app.students st
left join report.active_events e on e.type = 'draw.made' and (e.payload->>'studentId')::uuid = st.id
group by 1, 2, 3;

create view report.session_timeline as
select session_id, occurred_at, device_id, seq, type, payload
from report.active_events order by session_id, occurred_at, device_id, seq;
