-- profiles: created on sign-up, private to their owner.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'ana@example.com', '{"display_name": "Ana"}'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com', '{}');

select is(
  (select display_name from public.profiles where id = '11111111-1111-1111-1111-111111111111'),
  'Ana',
  'sign-up creates a profile with the display name from metadata'
);

select is(
  (select display_name from public.profiles where id = '22222222-2222-2222-2222-222222222222'),
  null,
  'sign-up without a display name still creates a profile'
);

-- Act as Ana.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

select results_eq(
  'select id from public.profiles',
  $$values ('11111111-1111-1111-1111-111111111111'::uuid)$$,
  'a user only sees their own profile'
);

select lives_ok(
  $$update public.profiles set height_cm = 165, goal = 'maintain_weight'
    where id = '11111111-1111-1111-1111-111111111111'$$,
  'a user can update their own profile'
);

select is_empty(
  $$update public.profiles set display_name = 'Hacked'
    where id = '22222222-2222-2222-2222-222222222222' returning id$$,
  'a user cannot update someone else''s profile'
);

select throws_ok(
  $$insert into public.profiles (id) values ('33333333-3333-3333-3333-333333333333')$$,
  '42501',
  null,
  'users cannot insert profiles directly'
);

select throws_ok(
  $$update public.profiles set height_cm = 10 where id = '11111111-1111-1111-1111-111111111111'$$,
  '23514',
  null,
  'height_cm must be realistic'
);

-- Signed-out visitor.
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);

select throws_ok(
  'select * from public.profiles',
  '42501',
  null,
  'signed-out visitors cannot read profiles at all'
);

reset role;
select is(
  (select display_name from public.profiles where id = '22222222-2222-2222-2222-222222222222'),
  null,
  'Ben''s profile was not changed by Ana'
);

select * from finish();
rollback;
