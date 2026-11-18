-- @file 05-source/database/70-migrations/V0007__subject-chinese.sql
-- @purpose Thêm môn "chinese" (Tiếng Trung) cho tiết học — môn mặc định của lớp học ChapyVoca
-- @sql-object app.class_sessions.subject
-- @standards SQL-03
-- @change openspec/changes/fix-ui-audit
alter table app.class_sessions drop constraint class_sessions_subject_check;
alter table app.class_sessions add constraint class_sessions_subject_check check (subject in ('chinese','math','literature','english','history','physics','chemistry'));
