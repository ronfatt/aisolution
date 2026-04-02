import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { getServerEnv } from "@/lib/env";
import {
  createCrisisResponse,
  detectHighRiskLanguage,
  shouldEscalateToCrisis,
} from "@/lib/ai/risk";
import {
  solaceStructuredResponseSchema,
  type SolaceStructuredResponse,
} from "@/lib/ai/schema";
import {
  buildSupportSystemPrompt,
  buildWeeklyReflectionPrompt,
} from "@/lib/ai/prompt";
import type { Tables } from "@/types/database";

type ConversationMessage = Pick<Tables<"chat_messages">, "role" | "content">;

function getOpenAIClient() {
  const env = getServerEnv();
  return new OpenAI({ apiKey: env.OPENAI_API_KEY });
}

function extractRefusalMessage(response: OpenAI.Responses.Response) {
  for (const item of response.output ?? []) {
    if (item.type !== "message") {
      continue;
    }

    const refusalContent = item.content.find(
      (content) => content.type === "refusal",
    );

    if (refusalContent?.type === "refusal") {
      return refusalContent.refusal;
    }
  }

  return null;
}

export async function generateSupportReply(params: {
  latestMessage: string;
  history: ConversationMessage[];
  profile: Tables<"profiles"> | null;
  intake: Tables<"user_intakes"> | null;
}) {
  const localRisk = detectHighRiskLanguage(params.latestMessage);

  if (localRisk.isHighRisk) {
    return {
      structured: createCrisisResponse(),
      refusal: null,
      matchedPatterns: localRisk.matchedPatterns,
    };
  }

  const env = getServerEnv();
  const client = getOpenAIClient();

  const response = await client.responses.parse({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text: buildSupportSystemPrompt({
              profile: params.profile,
              intake: params.intake,
            }),
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: [
              "Conversation history:",
              ...params.history.map(
                (message) => `${message.role.toUpperCase()}: ${message.content}`,
              ),
              `USER: ${params.latestMessage}`,
            ].join("\n"),
          },
        ],
      },
    ],
    text: {
      format: zodTextFormat(
        solaceStructuredResponseSchema,
        "solace_support_response",
      ),
    },
  });

  const refusal = extractRefusalMessage(response);
  const parsed = response.output_parsed;

  if (!parsed || refusal) {
    return {
      structured: createCrisisResponse(),
      refusal,
      matchedPatterns: [],
    };
  }

  const structured = solaceStructuredResponseSchema.parse(parsed);

  if (shouldEscalateToCrisis(structured, params.latestMessage)) {
    return {
      structured: {
        ...structured,
        phase: "crisis",
        risk_level: "crisis",
        show_crisis_screen: true,
      },
      refusal,
      matchedPatterns: [],
    };
  }

  return {
    structured,
    refusal,
    matchedPatterns: [],
  };
}

export async function generateWeeklyReflection(params: {
  profile: Tables<"profiles"> | null;
  checkIns: Tables<"daily_checkins">[];
  recentMessages: Tables<"chat_messages">[];
}) {
  const env = getServerEnv();
  const client = getOpenAIClient();

  const inputSummary = [
    `Preferred name: ${params.profile?.preferred_name ?? "Unknown"}`,
    `Check-ins: ${params.checkIns
      .map(
        (entry) =>
          `${entry.check_in_date}: mood ${entry.mood_score}/10, stress ${entry.stress_score}/10, energy ${entry.energy_score}/10, win: ${
            entry.wins ?? "n/a"
          }, next step: ${entry.next_step ?? "n/a"}`,
      )
      .join("\n")}`,
    `Recent messages: ${params.recentMessages
      .slice(-8)
      .map((message) => `${message.role}: ${message.content}`)
      .join("\n")}`,
  ].join("\n\n");

  const response = await client.responses.parse({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text: buildWeeklyReflectionPrompt(),
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: inputSummary,
          },
        ],
      },
    ],
    text: {
      format: zodTextFormat(
        solaceStructuredResponseSchema,
        "solace_weekly_reflection",
      ),
    },
  });

  const refusal = extractRefusalMessage(response);
  const parsed = response.output_parsed;

  if (!parsed || refusal) {
    return createCrisisResponse();
  }

  return solaceStructuredResponseSchema.parse(parsed) as SolaceStructuredResponse;
}
