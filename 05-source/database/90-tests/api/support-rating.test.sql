-- @file 05-source/database/90-tests/api/support-rating.test.sql
-- @purpose Đánh giá hỗ trợ: học viên chỉ đánh giá câu trả lời (không phải câu hỏi) trong cuộc của mình; đổi/bỏ đánh giá; "chưa đúng" đưa cuộc vào "cần xem lại" + chưa đọc cho quản trị đến khi người hỗ trợ trả lời; số liệu chỉ quản trị thấy
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/add-support-rating
reset role;
insert into auth."user" (id, name, email, role) values ('sr-a', 'Đánh Giá A', 'sr-a@example.test', 'learner'), ('sr-b', 'Đánh Giá B', 'sr-b@example.test', 'learner');
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('sr-adm', 'Quản Trị', 'sr-adm@example.test', 'platform_admin', true);
create temp table sr_ids (k text primary key, v uuid);
grant all on sr_ids to classplay_app;
set role classplay_app;
begin;
select api.begin_learner_request('sr-a');
insert into sr_ids values ('t', api.support_add_user_message(null, 'Bổ ngữ kết quả là gì?'));
select api.support_add_assistant_message((select v from sr_ids where k = 't'), 'Là phần đứng sau động từ…', '[]');
select pg_temp.expect_error($q$select api.support_rate_message((select id from report.support_messages where role = 'user'), 1)$q$, '42501', 'a learner cannot rate their own question');
select pg_temp.expect_error($q$select api.support_rate_message((select id from report.support_messages where role = 'assistant'), 5)$q$, '22023', 'only -1, 0 and 1 are ratings');
select api.support_rate_message((select id from report.support_messages where role = 'assistant'), 1);
select pg_temp.check((select rating from report.support_messages where role = 'assistant') = 1, 'helpful is stored');
select api.support_rate_message((select id from report.support_messages where role = 'assistant'), 0);
select pg_temp.check((select rating is null from report.support_messages where role = 'assistant'), 'a rating can be cleared');
select api.support_rate_message((select id from report.support_messages where role = 'assistant'), -1);
select pg_temp.check((select needs_review from report.support_threads), 'not helpful puts the thread in review');
commit;
begin;
select api.begin_learner_request('sr-b');
select pg_temp.expect_error($q$select api.support_rate_message((select max(id) from app.support_messages), 1)$q$, '42501', 'cannot rate in someone else''s thread');
select pg_temp.check((select rated_all from report.support_rating_stats) is null, 'learners see no rating stats');
commit;
begin;
select api.begin_admin_request('sr-adm');
select pg_temp.check((select unread_admin and needs_review from report.support_threads where id = (select v from sr_ids where k = 't')), 'admins see the review flag, unread');
select pg_temp.check((select needs_review >= 1 and rated_all >= 1 and helpful_all = 0 from report.support_rating_stats), 'stats count ratings and reviews');
select api.admin_support_reply((select v from sr_ids where k = 't'), 'Mình giải thích lại nhé.');
select pg_temp.check((select not needs_review from report.support_threads where id = (select v from sr_ids where k = 't')), 'an admin reply clears the review flag');
select pg_temp.expect_error($q$select api.support_rate_message((select max(id) from app.support_messages), 1)$q$, '42501', 'admins cannot rate as learners');
commit;
reset role;
