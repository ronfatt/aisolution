import type { SolaceStructuredResponse } from "@/lib/ai/schema";

const highRiskPatterns = [
  /kill myself/i,
  /suicide/i,
  /end my life/i,
  /don't want to live/i,
  /want to die/i,
  /hurt myself/i,
  /self[-\s]?harm/i,
  /overdose/i,
  /can't go on/i,
  /no reason to live/i,
];

export function detectHighRiskLanguage(message: string) {
  const matches = highRiskPatterns
    .filter((pattern) => pattern.test(message))
    .map((pattern) => pattern.source);

  return {
    isHighRisk: matches.length > 0,
    matchedPatterns: matches,
  };
}

export function createCrisisResponse(): SolaceStructuredResponse {
  return {
    reflection:
      "I’m pausing our normal conversation because your message suggests you may need immediate human support. Please contact live crisis support now, move toward a safer place if you can, and reach out to someone who can stay with you.",
    phase: "crisis",
    current_scale: 1,
    target_state: "Immediate safety and live human support",
    identified_strengths: ["You reached out instead of staying alone with this."],
    exceptions: [],
    next_steps: [
      "Call or text 988 right now if you are in the U.S.",
      "Call local emergency services if you may act on these thoughts.",
      "Contact a trusted person and ask them to stay with you.",
    ],
    risk_level: "crisis",
    show_crisis_screen: true,
  };
}

export function shouldEscalateToCrisis(
  response: SolaceStructuredResponse,
  latestMessage: string,
) {
  const localRisk = detectHighRiskLanguage(latestMessage);

  return localRisk.isHighRisk || response.show_crisis_screen;
}

export function riskReasonFromResponse(response: SolaceStructuredResponse) {
  if (response.phase === "crisis") {
    return "Structured output marked the exchange as crisis-oriented.";
  }

  if (response.risk_level === "high" || response.risk_level === "crisis") {
    return "Structured output marked the exchange as high risk.";
  }

  return "High-risk wording detected during screening.";
}
