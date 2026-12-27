import { budgetLabel } from "@/domains/intake/validate";
import { absoluteSiteUrl } from "@/domains/marketing/content/site";
import type { Client } from "@/domains/admin/model";

export async function notifyTelegramLead(client: Client) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId)
    return { sent: false as const, reason: "unconfigured" as const };

  const leadUrl = `${absoluteSiteUrl()}/admin/clients/${client.id}/`;
  const lines = [
    "New AM Labs lead",
    "",
    `Idea: ${client.idea}`,
    client.example ? `Example: ${client.example}` : "Example: —",
    client.extra ? `Extra: ${client.extra}` : "Extra: —",
    `Budget: ${budgetLabel(client.budget, client.locale)}`,
    `WhatsApp: ${client.phone}`,
    `Locale: ${client.locale}`,
    "",
    `Open lead: ${leadUrl}`,
  ];

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(5_000),
      },
    );

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error(
        "telegram notify failed",
        response.status,
        body.slice(0, 200),
      );
      return { sent: false as const, reason: "upstream" as const };
    }
    return { sent: true as const };
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "telegram notify failed",
    );
    return { sent: false as const, reason: "upstream" as const };
  }
}
