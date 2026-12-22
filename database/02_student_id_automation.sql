-- Aura Academy LK: automatic, permanent Student IDs
-- Run this ONCE in Supabase Dashboard > SQL Editor.
-- Existing Student IDs are preserved. New IDs use AURA-YYYY-0001 format.

create table if not exists public.student_id_counters (
  year integer primary key,
  last_value integer not null default 0
);

alter table public.student_id_counters enable row level security;
revoke all on public.student_id_counters from anon, authenticated;

create or replace function public.assign_aura_student_no()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_year integer;
  next_number integer;
begin
  if new.student_no is null or btrim(new.student_no) = '' then
    current_year := extract(year from timezone('Asia/Colombo', now()))::integer;

    insert into public.student_id_counters(year, last_value)
    values (current_year, 1)
    on conflict (year)
    do update set last_value = public.student_id_counters.last_value + 1
    returning last_value into next_number;

    new.student_no := 'AURA-' || current_year::text || '-' || lpad(next_number::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_assign_aura_student_no on public.students;
create trigger trg_assign_aura_student_no
before insert on public.students
for each row execute function public.assign_aura_student_no();

-- Protect IDs from accidental changes after creation.
create or replace function public.keep_aura_student_no_immutable()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.student_no is distinct from old.student_no then
    raise exception 'Student ID is permanent and cannot be changed.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_keep_aura_student_no on public.students;
create trigger trg_keep_aura_student_no
before update of student_no on public.students
for each row execute function public.keep_aura_student_no_immutable();
