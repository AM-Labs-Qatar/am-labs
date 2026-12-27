import { createClient } from "@/domains/admin/repository";
import { notifyTelegramLead } from "@/domains/intake/telegram";
import { leadNameFromIdea, type IntakeInput } from "@/domains/intake/validate";

export async function submitIntake(input: IntakeInput) {
  const client = await createClient({
    name: leadNameFromIdea(input.idea),
    contactName: "",
    email: "",
    phone: input.phone,
    paidStatus: "unpaid",
    stage: "lead",
    contractStatus: "none",
    quoteUrl: "",
    idea: input.idea,
    example: input.example,
    extra: input.extra,
    budget: input.budget,
    locale: input.locale,
  });

  try {
    await notifyTelegramLead(client);
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "telegram notify failed",
    );
  }

  return client;
}
