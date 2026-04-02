-- Replace this UUID with a real auth.users id before running.
\set seed_user_id '00000000-0000-0000-0000-000000000000'

insert into public.profiles (id, email, preferred_name, onboarding_completed)
values (:'seed_user_id', 'dev-user@example.com', 'Taylor', true)
on conflict (id) do update
set email = excluded.email,
    preferred_name = excluded.preferred_name,
    onboarding_completed = excluded.onboarding_completed;

insert into public.user_intakes (
  user_id,
  baseline_scale,
  support_scale,
  current_challenges,
  goals,
  support_preferences,
  coping_strategies,
  stressors,
  risk_level,
  summary,
  emergency_contact_name,
  emergency_contact_phone
)
values (
  :'seed_user_id',
  4,
  7,
  'Work stress and emotional fatigue have made it harder to recover between days.',
  'Feel steadier, notice what is already helping, and keep a few reliable small steps in motion.',
  array['Calm tone', 'Short reflections', 'Practical next steps'],
  array['Walking after lunch', 'Messaging a friend', 'Breathing slowly'],
  array['Sleep disruption', 'Conflict at work', 'Overcommitting'],
  'low',
  '{"support_preferences":["Calm tone","Short reflections","Practical next steps"]}'::jsonb,
  'Jordan',
  '+1 555 010 2200'
)
on conflict (user_id) do update
set baseline_scale = excluded.baseline_scale,
    support_scale = excluded.support_scale,
    current_challenges = excluded.current_challenges,
    goals = excluded.goals;
