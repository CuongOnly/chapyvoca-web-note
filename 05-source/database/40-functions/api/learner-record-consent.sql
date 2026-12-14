-- @file 05-source/database/40-functions/api/learner-record-consent.sql
-- @purpose Ghi nhận bằng chứng đồng ý xử lý dữ liệu cá nhân cho học viên hiện tại theo Luật BVDLCN 91/2025/QH15
-- @sql-object api.learner_record_consent
-- @standards SQL-05, SEC-04 (chỉ học viên chính chủ)
-- @change openspec/changes/add-learner-privacy-rights
create or replace function api.learner_record_consent(p_purpose text, p_policy_version text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_learner();
  if p_purpose is null or p_purpose not in ('account', 'support') then
    raise exception 'bad purpose' using errcode = '22023';
  end if;
  if p_policy_version is null or length(trim(p_policy_version)) not between 1 and 32 then
    raise exception 'bad policy_version' using errcode = '22023';
  end if;
  insert into app.user_consents (user_id, purpose, policy_version)
  values (app.current_user_id(), p_purpose, trim(p_policy_version));
end $$;
