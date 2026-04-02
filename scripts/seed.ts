import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const userId = process.env.DEV_SEED_USER_ID;

if (!supabaseUrl || !serviceRoleKey || !userId) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or DEV_SEED_USER_ID.",
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  await supabase.from("profiles").upsert(
    {
      id: userId,
      email: "dev-user@example.com",
      preferred_name: "Taylor",
      locale: "en",
      onboarding_completed: true,
    },
    { onConflict: "id" },
  );

  await supabase.from("user_intakes").upsert(
    {
      user_id: userId,
      baseline_scale: 4,
      support_scale: 7,
      current_challenges:
        "Work stress and emotional fatigue have made it harder to recover between days.",
      goals:
        "Feel steadier, notice what is already helping, and keep a few reliable small steps in motion.",
      support_preferences: ["Calm tone", "Short reflections", "Practical next steps"],
      coping_strategies: ["Walking after lunch", "Messaging a friend", "Breathing slowly"],
      stressors: ["Sleep disruption", "Conflict at work", "Overcommitting"],
      risk_level: "low",
      summary: {
        support_preferences: ["Calm tone", "Short reflections", "Practical next steps"],
      },
      emergency_contact_name: "Jordan",
      emergency_contact_phone: "+1 555 010 2200",
    },
    { onConflict: "user_id" },
  );

  const today = new Date();
  const checkIns = Array.from({ length: 5 }).map((_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - index);

    return {
      user_id: userId,
      check_in_date: date.toISOString().slice(0, 10),
      mood_score: Math.max(3, 7 - index),
      stress_score: Math.min(8, 4 + index),
      energy_score: Math.max(3, 6 - index),
      wins: index === 0 ? "Asked for help sooner." : "Stayed consistent with one small ritual.",
      notes: "A mix of stress and momentum. Small routines helped.",
      next_step: "Take a 10-minute walk and check in with one trusted person.",
    };
  });

  await supabase.from("daily_checkins").upsert(checkIns, {
    onConflict: "user_id,check_in_date",
  });

  const { data: session } = await supabase
    .from("chat_sessions")
    .insert({
      user_id: userId,
      title: "Feeling stretched thin",
      current_scale: 5,
      target_state: "A calmer evening with one manageable next step",
      risk_level: "low",
      status: "active",
      show_crisis_screen: false,
    })
    .select("*")
    .single();

  if (!session) {
    throw new Error("Unable to create seed session.");
  }

  await supabase.from("chat_messages").insert([
    {
      session_id: session.id,
      user_id: userId,
      role: "user",
      content: "I feel stretched thin and want to get back to something steadier.",
    },
    {
      session_id: session.id,
      user_id: userId,
      role: "assistant",
      content:
        "You’re already noticing what you want instead of only describing the strain. That suggests direction and self-awareness are still available to you.",
      structured_payload: {
        reflection:
          "You’re already noticing what you want instead of only describing the strain. That suggests direction and self-awareness are still available to you.",
        phase: "clarify",
        current_scale: 5,
        target_state: "A calmer evening with one manageable next step",
        identified_strengths: ["Self-awareness", "Willingness to reach out"],
        exceptions: ["You felt more settled after short walks last week"],
        next_steps: [
          "Take a 10-minute walk after work",
          "Send one message to a trusted person",
        ],
        risk_level: "low",
        show_crisis_screen: false,
      },
    },
  ]);

  await supabase.from("action_plans").insert([
    {
      user_id: userId,
      source_session_id: session.id,
      title: "Take a 10-minute walk after work",
      current_scale: 5,
      target_state: "A more settled evening",
      status: "active",
    },
    {
      user_id: userId,
      source_session_id: session.id,
      title: "Send one message to a trusted person",
      current_scale: 5,
      target_state: "Feeling less alone with the stress",
      status: "suggested",
    },
  ]);

  await supabase.from("coach_bookings").insert({
    user_id: userId,
    preferred_day: "Weekdays",
    preferred_time: "Late afternoon",
    timezone: "America/Los_Angeles",
    contact_preference: "Email",
    context_notes: "Would like support staying consistent with small routines.",
  });

  await supabase.from("weekly_reviews").upsert(
    {
      user_id: userId,
      week_start: "2026-03-30",
      week_end: "2026-04-05",
      summary: {
        reflection:
          "The week showed that stress stayed present, but you kept noticing small openings that helped. The strongest pattern was that brief movement and reaching out lowered the pressure faster than trying to carry it alone.",
        phase: "next_step",
        current_scale: 5,
        target_state: "More predictable recovery moments in the evening",
        identified_strengths: ["Consistency", "Honesty", "Follow-through"],
        exceptions: ["Lunch walks helped", "One supportive text shifted your evening"],
        next_steps: [
          "Protect one 10-minute pause each afternoon",
          "Keep one person in your support loop this week",
        ],
        risk_level: "low",
        show_crisis_screen: false,
      },
      wins: ["Consistency", "Honesty", "Follow-through"],
      triggers: ["Lunch walks helped", "One supportive text shifted your evening"],
      next_steps: [
        "Protect one 10-minute pause each afternoon",
        "Keep one person in your support loop this week",
      ],
    },
    { onConflict: "user_id,week_start,week_end" },
  );

  await supabase.from("risk_flags").insert({
    user_id: userId,
    session_id: session.id,
    reason: "Sample admin row for development.",
    severity: "moderate",
    source: "seed",
    status: "open",
    show_crisis_screen: true,
    triggered_keywords: ["sample-seed-flag"],
  });

  console.log("SOLACE development data seeded successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
