-- Initial nutriqa schema.
--
-- Tables
--   profiles     one row per user, created automatically on sign-up
--   foods        shared catalog (created_by is null) plus each user's own foods
--   daily_logs   one row per user per day (weight, water, notes)
--   meals        breakfast/lunch/dinner/snack inside a daily log
--   meal_items   a food and how many grams of it were eaten in a meal
--
-- Security
--   Row level security (RLS) is enabled on every table. Users only ever see
--   and change their own rows. The shared food catalog is read-only for
--   everyone and is managed with the service role (seed or admin tools).

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.sex as enum ('female', 'male');
comment on type public.sex is 'Biological sex, only used for energy estimates (BMR). Optional.';

create type public.activity_level as enum ('sedentary', 'light', 'moderate', 'active', 'very_active');

create type public.nutrition_goal as enum ('lose_weight', 'maintain_weight', 'gain_weight');

create type public.meal_type as enum ('breakfast', 'lunch', 'dinner', 'snack');

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 80),
  birth_date date check (birth_date >= '1900-01-01'),
  sex public.sex,
  height_cm numeric(4, 1) check (height_cm between 50 and 272),
  activity_level public.activity_level,
  goal public.nutrition_goal,
  daily_kcal_target integer check (daily_kcal_target between 800 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Personal data used to tailor guidance. One row per auth user.';

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Create a profile row whenever a user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- foods
-- ---------------------------------------------------------------------------

create table public.foods (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  brand text check (char_length(brand) <= 200),
  serving_size_g numeric(7, 2) check (serving_size_g > 0),
  kcal_per_100g numeric(6, 2) not null check (kcal_per_100g between 0 and 900),
  protein_g_per_100g numeric(5, 2) not null default 0 check (protein_g_per_100g between 0 and 100),
  carbs_g_per_100g numeric(5, 2) not null default 0 check (carbs_g_per_100g between 0 and 100),
  fat_g_per_100g numeric(5, 2) not null default 0 check (fat_g_per_100g between 0 and 100),
  fiber_g_per_100g numeric(5, 2) not null default 0 check (fiber_g_per_100g between 0 and 100),
  -- null = shared catalog food. Defaults to the signed-in user for user inserts.
  created_by uuid default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint foods_macros_fit_in_100g
    check (protein_g_per_100g + carbs_g_per_100g + fat_g_per_100g <= 100)
);
comment on table public.foods is 'Nutrition facts per 100 g. created_by null means shared catalog food.';

create index foods_created_by_idx on public.foods (created_by);
create index foods_name_lower_idx on public.foods (lower(name) text_pattern_ops);

create trigger foods_set_updated_at
before update on public.foods
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- daily_logs
-- ---------------------------------------------------------------------------

create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  log_date date not null,
  weight_kg numeric(5, 2) check (weight_kg between 20 and 500),
  water_ml integer not null default 0 check (water_ml between 0 and 20000),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_logs_one_per_day unique (user_id, log_date),
  -- Lets meals reference (id, user_id) so a meal can never point at another user's log.
  constraint daily_logs_id_user_id_key unique (id, user_id)
);
comment on table public.daily_logs is 'One entry per user per day.';

create trigger daily_logs_set_updated_at
before update on public.daily_logs
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- meals
-- ---------------------------------------------------------------------------

create table public.meals (
  id uuid primary key default gen_random_uuid(),
  daily_log_id uuid not null,
  user_id uuid not null default auth.uid(),
  meal_type public.meal_type not null,
  eaten_at timestamptz not null default now(),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint meals_daily_log_fkey
    foreign key (daily_log_id, user_id) references public.daily_logs (id, user_id) on delete cascade,
  constraint meals_id_user_id_key unique (id, user_id)
);

create index meals_daily_log_id_user_id_idx on public.meals (daily_log_id, user_id);
create index meals_user_id_idx on public.meals (user_id);

create trigger meals_set_updated_at
before update on public.meals
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- meal_items
-- ---------------------------------------------------------------------------

create table public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null,
  user_id uuid not null default auth.uid(),
  food_id uuid not null references public.foods (id) on delete restrict,
  quantity_g numeric(7, 2) not null check (quantity_g > 0 and quantity_g <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint meal_items_meal_fkey
    foreign key (meal_id, user_id) references public.meals (id, user_id) on delete cascade
);

create index meal_items_meal_id_user_id_idx on public.meal_items (meal_id, user_id);
create index meal_items_user_id_idx on public.meal_items (user_id);
create index meal_items_food_id_idx on public.meal_items (food_id);

create trigger meal_items_set_updated_at
before update on public.meal_items
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- daily_nutrition_totals view
-- ---------------------------------------------------------------------------

-- security_invoker makes the view respect the caller's RLS policies.
create view public.daily_nutrition_totals
with (security_invoker = true)
as
select
  dl.id as daily_log_id,
  dl.user_id,
  dl.log_date,
  coalesce(round(sum(mi.quantity_g * f.kcal_per_100g / 100), 1), 0)::numeric as kcal,
  coalesce(round(sum(mi.quantity_g * f.protein_g_per_100g / 100), 1), 0)::numeric as protein_g,
  coalesce(round(sum(mi.quantity_g * f.carbs_g_per_100g / 100), 1), 0)::numeric as carbs_g,
  coalesce(round(sum(mi.quantity_g * f.fat_g_per_100g / 100), 1), 0)::numeric as fat_g,
  coalesce(round(sum(mi.quantity_g * f.fiber_g_per_100g / 100), 1), 0)::numeric as fiber_g
from public.daily_logs dl
left join public.meals m on m.daily_log_id = dl.id
left join public.meal_items mi on mi.meal_id = m.id
left join public.foods f on f.id = mi.food_id
group by dl.id, dl.user_id, dl.log_date;

comment on view public.daily_nutrition_totals is 'Calories and macros per daily log, computed from meal items.';

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
-- (select auth.uid()) is wrapped in a sub-select so Postgres evaluates it once
-- per query instead of once per row.

alter table public.profiles enable row level security;
alter table public.foods enable row level security;
alter table public.daily_logs enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;

-- Personal tables are never visible to signed-out (anon) clients.
revoke all on public.profiles, public.daily_logs, public.meals, public.meal_items from anon;
revoke all on public.daily_nutrition_totals from anon;
-- Profiles are created by the sign-up trigger and removed with the auth user.
revoke insert, delete on public.profiles from authenticated;

-- profiles
create policy "Users can read their own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create policy "Users can update their own profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- foods
-- One select policy per role: Postgres runs every matching permissive policy
-- for each row, so two policies for the same role would cost twice as much.
create policy "Visitors can read catalog foods"
on public.foods for select to anon
using (created_by is null);

create policy "Users can read catalog foods and their own foods"
on public.foods for select to authenticated
using (created_by is null or (select auth.uid()) = created_by);

create policy "Users can add their own foods"
on public.foods for insert to authenticated
with check ((select auth.uid()) = created_by);

create policy "Users can update their own foods"
on public.foods for update to authenticated
using ((select auth.uid()) = created_by)
with check ((select auth.uid()) = created_by);

create policy "Users can delete their own foods"
on public.foods for delete to authenticated
using ((select auth.uid()) = created_by);

-- daily_logs
create policy "Users can read their own daily logs"
on public.daily_logs for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can add their own daily logs"
on public.daily_logs for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own daily logs"
on public.daily_logs for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own daily logs"
on public.daily_logs for delete to authenticated
using ((select auth.uid()) = user_id);

-- meals
create policy "Users can read their own meals"
on public.meals for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can add their own meals"
on public.meals for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own meals"
on public.meals for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own meals"
on public.meals for delete to authenticated
using ((select auth.uid()) = user_id);

-- meal_items: the food must also be one the user can see (catalog or own),
-- so nobody can reference another user's private food by guessing its id.
create policy "Users can read their own meal items"
on public.meal_items for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can add their own meal items"
on public.meal_items for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.foods f where f.id = food_id)
);

create policy "Users can update their own meal items"
on public.meal_items for update to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.foods f where f.id = food_id)
);

create policy "Users can delete their own meal items"
on public.meal_items for delete to authenticated
using ((select auth.uid()) = user_id);
