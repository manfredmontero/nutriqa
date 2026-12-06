-- Local development seed data. Runs after migrations on `supabase db reset`.
-- Never runs against a hosted project unless you push it on purpose.
--
-- Shared food catalog (created_by is null). Values are per 100 g and rounded,
-- based on typical USDA FoodData Central entries.

insert into public.foods
  (name, serving_size_g, kcal_per_100g, protein_g_per_100g, carbs_g_per_100g, fat_g_per_100g, fiber_g_per_100g, created_by)
values
  ('Apple, raw',                    182, 52,  0.3,  13.8, 0.2,  2.4, null),
  ('Banana, raw',                   118, 89,  1.1,  22.8, 0.3,  2.6, null),
  ('Orange, raw',                   131, 47,  0.9,  11.8, 0.1,  2.4, null),
  ('Broccoli, raw',                  91, 34,  2.8,   6.6, 0.4,  2.6, null),
  ('Carrot, raw',                    61, 41,  0.9,   9.6, 0.2,  2.8, null),
  ('Spinach, raw',                   30, 23,  2.9,   3.6, 0.4,  2.2, null),
  ('Chicken breast, cooked',        100, 165, 31.0,  0.0, 3.6,  0.0, null),
  ('Salmon, cooked',                100, 206, 22.1,  0.0, 12.4, 0.0, null),
  ('Egg, whole, boiled',             50, 155, 12.6,  1.1, 10.6, 0.0, null),
  ('Black beans, cooked',           172, 132, 8.9,  23.7, 0.5,  8.7, null),
  ('White rice, cooked',            158, 130, 2.7,  28.2, 0.3,  0.4, null),
  ('Brown rice, cooked',            195, 123, 2.7,  25.6, 1.0,  1.6, null),
  ('Oats, rolled, dry',              40, 379, 13.2, 67.7, 6.5, 10.1, null),
  ('Whole wheat bread',              32, 252, 12.4, 42.7, 3.5,  6.0, null),
  ('Corn tortilla',                  26, 218, 5.7,  44.6, 2.9,  6.3, null),
  ('Avocado, raw',                  150, 160, 2.0,   8.5, 14.7, 6.7, null),
  ('Milk, whole',                   244, 61,  3.2,   4.8, 3.3,  0.0, null),
  ('Greek yogurt, plain, nonfat',   170, 59,  10.2,  3.6, 0.4,  0.0, null),
  ('Almonds',                        28, 579, 21.2, 21.6, 49.9, 12.5, null),
  ('Olive oil',                      14, 884, 0.0,   0.0, 100.0, 0.0, null);
