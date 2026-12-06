-- daily_logs, meals, meal_items and the totals view.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'ana@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');

insert into public.foods (id, name, kcal_per_100g, protein_g_per_100g, carbs_g_per_100g, fat_g_per_100g, created_by) values
  ('f0000000-0000-0000-0000-000000000001', 'Test rice', 130, 2.7, 28.2, 0.3, null),
  ('f0000000-0000-0000-0000-000000000002', 'Test chicken', 165, 31, 0, 3.6, null),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'Ben''s private shake', 100, 10, 10, 1, '22222222-2222-2222-2222-222222222222');

-- Ben logs a day so we can check Ana cannot touch it.
insert into public.daily_logs (id, user_id, log_date) values
  ('b1000000-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', '2026-01-01');
insert into public.meals (id, daily_log_id, user_id, meal_type) values
  ('b2000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'lunch');

-- Ana.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

select lives_ok(
  $$insert into public.daily_logs (id, log_date, water_ml) values ('a1000000-0000-0000-0000-000000000001', '2026-01-01', 1500)$$,
  'a user can start a daily log (user_id defaults to them)'
);

select throws_ok(
  $$insert into public.daily_logs (log_date) values ('2026-01-01')$$,
  '23505', null,
  'only one daily log per user per day'
);

select lives_ok(
  $$insert into public.meals (id, daily_log_id, meal_type)
    values ('a2000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'lunch')$$,
  'a user can add a meal to their own daily log'
);

select lives_ok(
  $$insert into public.meal_items (meal_id, food_id, quantity_g) values
    ('a2000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 200),
    ('a2000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000002', 150)$$,
  'a user can add catalog foods to their meal'
);

select results_eq(
  $$select kcal, protein_g, carbs_g, fat_g from public.daily_nutrition_totals
    where daily_log_id = 'a1000000-0000-0000-0000-000000000001'$$,
  -- rice 200 g: 260 kcal, 5.4 P, 56.4 C, 0.6 F; chicken 150 g: 247.5 kcal, 46.5 P, 0 C, 5.4 F
  $$values (507.5::numeric, 51.9::numeric, 56.4::numeric, 6.0::numeric)$$,
  'daily totals add up calories and macros from meal items'
);

select is(
  (select count(*)::int from public.daily_nutrition_totals),
  1,
  'the totals view only shows the user''s own days'
);

select is_empty(
  'select id from public.daily_logs where user_id <> auth.uid()',
  'a user cannot see other users'' daily logs'
);

select is_empty(
  'select id from public.meals where user_id <> auth.uid()',
  'a user cannot see other users'' meals'
);

select throws_ok(
  $$insert into public.meals (daily_log_id, meal_type)
    values ('b1000000-0000-0000-0000-000000000001', 'snack')$$,
  '23503', null,
  'a user cannot add a meal to someone else''s daily log'
);

select throws_ok(
  $$insert into public.meal_items (meal_id, food_id, quantity_g)
    values ('a2000000-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000001', 100)$$,
  '42501', null,
  'a user cannot log someone else''s private food'
);

select throws_ok(
  $$insert into public.meal_items (meal_id, food_id, quantity_g)
    values ('a2000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 0)$$,
  '23514', null,
  'quantity must be greater than zero'
);

select lives_ok(
  $$delete from public.daily_logs where id = 'a1000000-0000-0000-0000-000000000001'$$,
  'deleting a daily log removes its meals and items (cascade)'
);

select * from finish();
rollback;
