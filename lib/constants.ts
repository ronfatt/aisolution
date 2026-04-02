export const appName = "SOLACE";

export const disclaimerText =
  "SOLACE offers emotional support and solution-focused reflection. It does not provide emergency care, medical treatment, diagnosis, or medication advice.";

export const navItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/chat", label: "Support Guide" },
  { href: "/checkin", label: "Daily Check-in" },
  { href: "/weekly-review", label: "Weekly Review" },
  { href: "/support", label: "Human Support" },
] as const;

export const crisisResources = [
  {
    label: "Call or text 988",
    detail:
      "If you are in the U.S. and feel at risk right now, contact the 988 Suicide & Crisis Lifeline for immediate support.",
    href: "https://988lifeline.org",
  },
  {
    label: "Call emergency services",
    detail:
      "If there is immediate danger, call local emergency services now or go to the nearest emergency department.",
    href: "https://www.samhsa.gov/mental-health/988",
  },
  {
    label: "Reach a trusted person",
    detail:
      "Ask a trusted friend, family member, or local support person to stay with you while you get live help.",
    href: "https://www.samhsa.gov/find-help/national-helpline",
  },
] as const;

export const solutionFocusedPhases = [
  "entry",
  "clarify",
  "miracle",
  "scaling",
  "exception",
  "next_step",
  "crisis",
] as const;
