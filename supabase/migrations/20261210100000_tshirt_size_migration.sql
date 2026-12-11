-- Replace jersey customization fields with mandatory tshirt_size
-- Safely backfills existing registrations without deleting registration or payment records.

-- 1. Add tshirt_size column if not present
alter table public.registrations
  add column if not exists tshirt_size text;

-- 2. Backfill tshirt_size safely from existing tshirt_size or legacy jersey_size
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'registrations'
      and column_name = 'jersey_size'
  ) then
    execute $sql$
      update public.registrations
      set tshirt_size = case upper(trim(coalesce(tshirt_size, jersey_size, '')))
        when 'S' then 'S'
        when 'M' then 'M'
        when 'L' then 'L'
        when 'XL' then 'XL'
        when 'XXL' then 'XXL'
        when '2XL' then 'XXL'
        when 'XXXL' then 'XXXL'
        when '3XL' then 'XXXL'
        when '4XL' then 'XXXL'
        else 'L'
      end
      where tshirt_size is null
         or upper(trim(tshirt_size)) not in ('S', 'M', 'L', 'XL', 'XXL', 'XXXL')
    $sql$;
  else
    update public.registrations
    set tshirt_size = case upper(trim(coalesce(tshirt_size, '')))
      when 'S' then 'S'
      when 'M' then 'M'
      when 'L' then 'L'
      when 'XL' then 'XL'
      when 'XXL' then 'XXL'
      when '2XL' then 'XXL'
      when 'XXXL' then 'XXXL'
      when '3XL' then 'XXXL'
      when '4XL' then 'XXXL'
      else 'L'
    end
    where tshirt_size is null
       or upper(trim(tshirt_size)) not in ('S', 'M', 'L', 'XL', 'XXL', 'XXXL');
  end if;
end $$;

-- 3. Enforce mandatory tshirt_size constraint
alter table public.registrations
  alter column tshirt_size set not null;

alter table public.registrations
  drop constraint if exists registrations_tshirt_size_check;

alter table public.registrations
  add constraint registrations_tshirt_size_check
  check (tshirt_size in ('S', 'M', 'L', 'XL', 'XXL', 'XXXL'));

-- 4. Relax legacy jersey customization columns so new registrations do not require them
do $$
declare
  r record;
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'registrations' and column_name = 'jersey_back_name'
  ) then
    alter table public.registrations alter column jersey_back_name drop not null;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'registrations' and column_name = 'jersey_number'
  ) then
    alter table public.registrations alter column jersey_number drop not null;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'registrations' and column_name = 'jersey_size'
  ) then
    alter table public.registrations alter column jersey_size drop not null;
  end if;

  for r in
    select conname
    from pg_constraint
    where conrelid = 'public.registrations'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ~* '(jersey_number|jersey_size|jersey_back_name)'
  loop
    execute format('alter table public.registrations drop constraint if exists %I', r.conname);
  end loop;
end $$;

-- 5. Replace create_registration RPC without jersey customization fields
drop function if exists public.create_registration(
  text, text, text, text, text, text, text, text, text, text, text, text, text, text, text
);

create or replace function public.create_registration(
  p_full_name text,
  p_class_roll text,
  p_student_id text,
  p_contact_mobile_number text,
  p_academic_group text,
  p_academic_section text,
  p_student_photo text,
  p_send_method text,
  p_sender_mobile_no text,
  p_payment_time text,
  p_transaction_id text,
  p_tshirt_size text,
  p_gender text
)
returns public.registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_next record;
  v_new_reg public.registrations;
  clean_id text := trim(coalesce(p_student_id, ''));
  clean_size text := upper(trim(coalesce(p_tshirt_size, '')));
  clean_method text := lower(trim(coalesce(p_send_method, '')));
  clean_gender text := lower(trim(coalesce(p_gender, '')));
begin
  if clean_id = '' or trim(coalesce(p_full_name, '')) = '' or trim(coalesce(p_class_roll, '')) = '' then
    raise exception 'REQUIRED_FIELD_MISSING: Full Name, Class Roll, and Student ID are required.';
  end if;
  if clean_method not in ('bkash', 'nagad') then
    raise exception 'INVALID_PAYMENT_METHOD: Payment method must be bKash or Nagad.';
  end if;
  if clean_size not in ('S', 'M', 'L', 'XL', 'XXL', 'XXXL') then
    raise exception 'INVALID_TSHIRT_SIZE: Please select a valid T-shirt size (S, M, L, XL, XXL, XXXL).';
  end if;
  if clean_gender not in ('male', 'female') then
    raise exception 'REQUIRED_FIELD_MISSING: Gender selection is required.';
  end if;
  if exists (select 1 from public.registrations r where trim(r.student_id) = clean_id) then
    raise exception 'DUPLICATE_REGISTRATION: Student ID already registered.';
  end if;

  lock table public.registrations in share row exclusive mode;
  select next_sl_no, next_registration_no into v_next from public.get_next_registration_number();

  insert into public.registrations (
    sl_no, registration_no, full_name, class_roll, student_id,
    contact_mobile_number, academic_group, academic_section, student_photo,
    send_method, sender_mobile_no, payment_time, transaction_id,
    tshirt_size, gender, status
  ) values (
    v_next.next_sl_no, v_next.next_registration_no, trim(p_full_name), trim(p_class_roll), clean_id,
    trim(p_contact_mobile_number), trim(p_academic_group), trim(p_academic_section), p_student_photo,
    clean_method, trim(p_sender_mobile_no), trim(p_payment_time),
    nullif(trim(p_transaction_id), ''), clean_size, clean_gender, 'pending'
  ) returning * into v_new_reg;

  return v_new_reg;
end;
$$;

grant execute on function public.create_registration(
  text, text, text, text, text, text, text, text, text, text, text, text, text
) to anon, authenticated, service_role;

-- 6. Replace resubmit_rejected_registration RPC without jersey customization fields
drop function if exists public.resubmit_rejected_registration(
  uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text
);

create or replace function public.resubmit_rejected_registration(
  p_registration_id uuid,
  p_original_student_id text,
  p_original_full_name text,
  p_original_class_roll text,
  p_original_academic_group text,
  p_original_academic_section text,
  p_full_name text,
  p_class_roll text,
  p_student_id text,
  p_contact_mobile_number text,
  p_academic_group text,
  p_academic_section text,
  p_student_photo text,
  p_send_method text,
  p_sender_mobile_no text,
  p_payment_time text,
  p_transaction_id text,
  p_tshirt_size text,
  p_gender text
)
returns public.registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reg public.registrations;
  clean_size text := upper(trim(coalesce(p_tshirt_size, '')));
  clean_method text := lower(trim(coalesce(p_send_method, '')));
  clean_gender text := lower(trim(coalesce(p_gender, '')));
begin
  if clean_size not in ('S', 'M', 'L', 'XL', 'XXL', 'XXXL') then
    raise exception 'INVALID_TSHIRT_SIZE: Please select a valid T-shirt size (S, M, L, XL, XXL, XXXL).';
  end if;
  if clean_method not in ('bkash', 'nagad') then
    raise exception 'INVALID_PAYMENT_METHOD: Payment method must be bKash or Nagad.';
  end if;

  select * into v_reg
  from public.registrations
  where id = p_registration_id
    and status = 'rejected'
    and hidden_from_web = false;

  if not found then
    raise exception 'REJECTED_REGISTRATION_NOT_FOUND' using errcode = 'P0001';
  end if;

  if trim(v_reg.student_id) <> trim(coalesce(p_original_student_id, ''))
     or lower(trim(v_reg.full_name)) <> lower(trim(coalesce(p_original_full_name, ''))) then
    raise exception 'REJECTED_REGISTRATION_PROOF_FAILED' using errcode = '42501';
  end if;

  update public.registrations
  set full_name = trim(p_full_name),
      class_roll = trim(p_class_roll),
      student_id = trim(p_student_id),
      contact_mobile_number = trim(p_contact_mobile_number),
      academic_group = trim(p_academic_group),
      academic_section = trim(p_academic_section),
      student_photo = coalesce(p_student_photo, student_photo),
      send_method = clean_method,
      sender_mobile_no = trim(p_sender_mobile_no),
      payment_time = trim(p_payment_time),
      transaction_id = nullif(trim(p_transaction_id), ''),
      tshirt_size = clean_size,
      gender = clean_gender,
      status = 'pending',
      reject_reason = null,
      rejected_at = null,
      rejected_by = null,
      updated_at = now()
  where id = p_registration_id
  returning * into v_reg;

  return v_reg;
end;
$$;

grant execute on function public.resubmit_rejected_registration(
  uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text
) to anon, authenticated, service_role;

-- 7. Update lookup_invitation_card RPC to return tshirt_size instead of jersey customization fields
create or replace function public.lookup_invitation_card(
  p_registration_no text,
  p_student_name text default null
)
returns json
language plpgsql
security definer
as $$
declare
  clean_reg text := upper(trim(coalesce(p_registration_no, '')));
  r record;
begin
  select * into r from public.registrations
  where upper(registration_no) = clean_reg
  limit 1;

  if not found or r.hidden_from_web = true then
    return json_build_object('found', false, 'status', 'hidden_or_not_found', 'can_download', false);
  end if;

  if r.status = 'pending' then
    if p_student_name is not null and lower(trim(p_student_name)) <> lower(trim(r.full_name)) then
      return json_build_object('found', false, 'status', 'name_mismatch', 'can_download', false);
    end if;
    return json_build_object(
      'found', true,
      'status', 'pending',
      'can_download', false,
      'registration_no', r.registration_no,
      'full_name', r.full_name,
      'class_roll', r.class_roll,
      'student_id', r.student_id,
      'academic_group', r.academic_group,
      'academic_section', r.academic_section
    );
  elsif r.status = 'rejected' then
    if p_student_name is null or lower(trim(coalesce(p_student_name, ''))) <> lower(trim(r.full_name)) then
      return json_build_object('found', false, 'status', 'name_mismatch', 'can_download', false);
    end if;
    return json_build_object(
      'found', true,
      'status', 'rejected',
      'can_download', false,
      'registration_no', r.registration_no,
      'full_name', r.full_name,
      'reject_reason', r.reject_reason,
      'rejected_at', r.rejected_at
    );
  else
    return json_build_object(
      'found', true,
      'status', 'approved',
      'can_download', true,
      'id', r.id,
      'sl_no', r.sl_no,
      'registration_no', r.registration_no,
      'full_name', r.full_name,
      'class_roll', r.class_roll,
      'student_id', r.student_id,
      'contact_mobile_number', r.contact_mobile_number,
      'academic_group', r.academic_group,
      'academic_section', r.academic_section,
      'student_photo', r.student_photo,
      'send_method', r.send_method,
      'sender_mobile_no', r.sender_mobile_no,
      'payment_time', r.payment_time,
      'transaction_id', r.transaction_id,
      'tshirt_size', r.tshirt_size,
      'gender', r.gender,
      'approved_at', r.approved_at,
      'created_at', r.created_at,
      'updated_at', r.updated_at
    );
  end if;
end;
$$;

-- 8. Update get_rejected_registration_for_resubmission RPC to return tshirt_size
create or replace function public.get_rejected_registration_for_resubmission(
  p_registration_no text,
  p_student_name text,
  p_student_id text
)
returns json
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r public.registrations;
  clean_reg text := upper(trim(coalesce(p_registration_no, '')));
  clean_name text := lower(trim(coalesce(p_student_name, '')));
  clean_student_id text := trim(coalesce(p_student_id, ''));
begin
  if clean_reg = '' or clean_name = '' or clean_student_id = '' then
    return json_build_object('found', false, 'status', 'invalid_recovery_proof');
  end if;

  select * into r
  from public.registrations
  where upper(registration_no) = clean_reg
    and hidden_from_web = false
    and status = 'rejected'
    and lower(trim(full_name)) = clean_name
    and trim(student_id) = clean_student_id
  limit 1;

  if not found then
    return json_build_object('found', false, 'status', 'recovery_not_found');
  end if;

  return json_build_object(
    'found', true,
    'status', 'rejected',
    'id', r.id,
    'sl_no', r.sl_no,
    'registration_no', r.registration_no,
    'full_name', r.full_name,
    'class_roll', r.class_roll,
    'student_id', r.student_id,
    'contact_mobile_number', r.contact_mobile_number,
    'academic_group', r.academic_group,
    'academic_section', r.academic_section,
    'student_photo', r.student_photo,
    'send_method', r.send_method,
    'sender_mobile_no', r.sender_mobile_no,
    'payment_time', r.payment_time,
    'transaction_id', r.transaction_id,
    'tshirt_size', r.tshirt_size,
    'gender', r.gender,
    'reject_reason', r.reject_reason,
    'rejected_at', r.rejected_at,
    'created_at', r.created_at,
    'updated_at', r.updated_at
  );
end;
$$;

-- 9. Update save_registration_edit_atomic RPC if edit session table exists
do $$
begin
  if to_regclass('private.registration_edit_sessions') is not null then
    create or replace function public.save_registration_edit_atomic(
      p_token_hash text,
      p_registration jsonb
    ) returns jsonb
    language plpgsql
    security definer
    set search_path = ''
    as $fn$
    declare
      v_session private.registration_edit_sessions;
      v_record public.registrations;
      v_deadline timestamptz;
      v_registration_open boolean;
      v_key text;
      v_allowed text[] := array[
        'full_name','class_roll','student_id','contact_mobile_number',
        'academic_group','academic_section','student_photo','send_method',
        'sender_mobile_no','payment_time','transaction_id','tshirt_size'
      ]::text[];
      v_name text;
      v_roll text;
      v_student_id text;
      v_contact text;
      v_group text;
      v_section text;
      v_send_method text;
      v_sender text;
      v_payment_time text;
      v_tshirt_size text;
    begin
      if p_registration is null or jsonb_typeof(p_registration) <> 'object' then
        return jsonb_build_object('success',false,'message','Invalid registration payload.');
      end if;

      for v_key in select jsonb_object_keys(p_registration) loop
        if not (v_key = any(v_allowed)) then
          return jsonb_build_object('success',false,'message','Unsupported registration field.');
        end if;
      end loop;

      select *
        into v_session
        from private.registration_edit_sessions
       where token_hash = p_token_hash
         and expires_at > clock_timestamp()
       for update;

      if not found then
        return jsonb_build_object('success',false,'message','Edit session expired. Verify your registration again.');
      end if;

      select edit_deadline, registration_open
        into v_deadline, v_registration_open
        from public.registration_edit_settings
       where singleton = true
       for share;

      if not coalesce(v_registration_open, true) then
        delete from private.registration_edit_sessions where token_hash = p_token_hash;
        return jsonb_build_object('success',false,'message','Registration is closed. Editing is unavailable.');
      end if;

      if v_deadline is null or clock_timestamp() > v_deadline then
        delete from private.registration_edit_sessions where token_hash = p_token_hash;
        return jsonb_build_object('success',false,'message','The registration editing deadline has passed.');
      end if;

      select *
        into v_record
        from public.registrations
       where id = v_session.registration_id
       for update;

      if not found or v_record.hidden_from_web then
        delete from private.registration_edit_sessions where token_hash = p_token_hash;
        return jsonb_build_object('success',false,'message','Registration not found.');
      end if;

      if v_record.status = 'rejected' then
        return jsonb_build_object('success',false,'message','Rejected registrations must use the existing correction process.');
      end if;
      if v_record.edit_locked then
        return jsonb_build_object('success',false,'message','Editing is individually locked.');
      end if;
      if v_record.edit_count >= 5 then
        return jsonb_build_object('success',false,'message','The maximum of 5 successful edits has been reached.');
      end if;

      v_name := nullif(btrim(p_registration->>'full_name'),'');
      v_roll := nullif(btrim(p_registration->>'class_roll'),'');
      v_student_id := nullif(btrim(p_registration->>'student_id'),'');
      v_contact := p_registration->>'contact_mobile_number';
      v_group := nullif(btrim(p_registration->>'academic_group'),'');
      v_section := nullif(btrim(p_registration->>'academic_section'),'');
      v_send_method := lower(coalesce(p_registration->>'send_method',''));
      v_sender := p_registration->>'sender_mobile_no';
      v_payment_time := nullif(btrim(p_registration->>'payment_time'),'');
      v_tshirt_size := upper(btrim(coalesce(p_registration->>'tshirt_size','')));

      if v_name is null or length(v_name) > 120
         or v_roll is null or length(v_roll) > 30
         or v_student_id is null or length(v_student_id) > 40
         or coalesce(v_contact,'') !~ '^[0-9]{11}$'
         or v_group is null or v_section is null
         or v_send_method not in ('bkash','nagad')
         or coalesce(v_sender,'') !~ '^[0-9]{11}$'
         or v_payment_time is null
         or v_tshirt_size not in ('S','M','L','XL','XXL','XXXL') then
        return jsonb_build_object('success',false,'message','One or more submitted fields are invalid.');
      end if;

      update public.registrations
         set full_name = v_name,
             class_roll = v_roll,
             student_id = v_student_id,
             contact_mobile_number = v_contact,
             academic_group = v_group,
             academic_section = v_section,
             student_photo = case
               when p_registration ? 'student_photo' then p_registration->>'student_photo'
               else v_record.student_photo
             end,
             send_method = v_send_method,
             sender_mobile_no = v_sender,
             payment_time = v_payment_time,
             transaction_id = nullif(btrim(coalesce(p_registration->>'transaction_id','')),''),
             tshirt_size = v_tshirt_size,
             edit_count = v_record.edit_count + 1,
             last_edited_at = clock_timestamp(),
             last_edit_source = 'student',
             updated_at = clock_timestamp()
       where id = v_record.id
       returning * into v_record;

      delete from private.registration_edit_sessions where token_hash = p_token_hash;

      return jsonb_build_object(
        'success',true,
        'edit_count',v_record.edit_count,
        'record',to_jsonb(v_record)
      );
    end;
    $fn$;

    revoke all on function public.save_registration_edit_atomic(text,jsonb) from public,anon,authenticated;
    grant execute on function public.save_registration_edit_atomic(text,jsonb) to service_role;
  end if;
end $$;
