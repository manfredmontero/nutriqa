-- foods: shared catalog readable by everyone, personal foods private.
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'ana@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');

insert into public.foods (id, name, kcal_per_100g, created_by) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Ana''s granola', 450, '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'Ben''s smoothie', 80, '22222222-2222-2222-2222-222222222222');

-- Signed-out visitor.
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);

select is(
  (select count(*)::int from public.foods where created_by is not null),
  0,
  'signed-out visitors never see personal foods'
);
select ok(
  (select count(*) > 0 from public.foods),
  'signed-out visitors can browse the catalog'
);
select throws_ok(
  $$insert into public.foods (name, kcal_per_100g) values ('Spam', 1)$$,
  '42501', null,
  'signed-out visitors cannot add foods'
);

-- Ana.
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

select results_eq(
  'select name from public.foods where created_by is not null',
  $$values ('Ana''s granola'::text)$$,
  'a user sees their own foods but not other users'' foods'
);

select lives_ok(
  $$insert into public.foods (name, kcal_per_100g, protein_g_per_100g) values ('Ana''s bar', 400, 20)$$,
  'a user can add a food; created_by defaults to them'
);
select is(
  (select created_by from public.foods where name = 'Ana''s bar'),
  '11111111-1111-1111-1111-111111111111'::uuid,
  'created_by was filled in from the session'
);

select throws_ok(
  $$insert into public.foods (name, kcal_per_100g, created_by)
    values ('Fake', 1, '22222222-2222-2222-2222-222222222222')$$,
  '42501', null,
  'a user cannot add a food on behalf of someone else'
);

select is_empty(
  $$update public.foods set kcal_per_100g = 0 where created_by is null returning id$$,
  'a user cannot edit the shared catalog'
);

select is_empty(
  $$delete from public.foods where id = 'bbbbbbbb-0000-0000-0000-000000000001' returning id$$,
  'a user cannot delete someone else''s food'
);

select throws_ok(
  $$insert into public.foods (name, kcal_per_100g, protein_g_per_100g, carbs_g_per_100g, fat_g_per_100g)
    values ('Impossible', 500, 60, 50, 10)$$,
  '23514', null,
  'macros per 100 g cannot add up to more than 100 g'
);

select * from finish();
rollback;
