-- Structural guarantees: every table is protected by RLS and the view
-- respects the caller's permissions.
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tables_are(
  'public',
  array['profiles', 'foods', 'daily_logs', 'meals', 'meal_items'],
  'public schema has exactly the expected tables'
);

select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity),
  0,
  'row level security is enabled on every public table'
);

select ok(
  (select 'security_invoker=true' = any (reloptions) from pg_class
   where oid = 'public.daily_nutrition_totals'::regclass),
  'daily_nutrition_totals runs with the caller''s permissions (security_invoker)'
);

select policies_are('public', 'profiles', array[
  'Users can read their own profile',
  'Users can update their own profile'
]);

select policies_are('public', 'foods', array[
  'Visitors can read catalog foods',
  'Users can read catalog foods and their own foods',
  'Users can add their own foods',
  'Users can update their own foods',
  'Users can delete their own foods'
]);

select has_trigger('auth', 'users', 'on_auth_user_created', 'sign-up trigger exists');

select ok(
  (select count(*) > 0 from public.foods where created_by is null),
  'seed loaded a shared food catalog'
);

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosecdef
     and not coalesce(array_to_string(p.proconfig, ',') like '%search_path=%', false)),
  0,
  'every security definer function pins its search_path'
);

select * from finish();
rollback;
