-- @file 05-source/database/20-tables/class-teachers.sql
-- @purpose Bảng app.class_teachers (giáo viên phụ trách lớp; user_id = id của Better Auth)
-- @sql-object app.class_teachers
-- @standards SQL-03, SQL-06, SQL-11
-- @change openspec/changes/db-data-layer
create table app.class_teachers (
  school_id uuid not null,
  class_id  uuid not null,
  user_id   text not null check (length(user_id) between 1 and 64),
  primary key (class_id, user_id),
  foreign key (class_id, school_id) references app.classes (id, school_id) on delete cascade
);
create index class_teachers_user_idx on app.class_teachers (user_id);
