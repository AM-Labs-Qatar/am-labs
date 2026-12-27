"use client";

import { useActionState, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/ui/button";
import { useDeskLive } from "@/domains/admin/ui/desk-live";
import type { FormState } from "@/domains/admin/model";

const fieldLabel: Record<string, string> = {
  name: "Name",
  contactName: "Contact name",
  email: "Email",
  phone: "Phone",
  paidStatus: "Paid status",
  stage: "Stage",
  contractStatus: "Contract",
  quoteUrl: "Quotation PDF",
  url: "Live site",
  repoUrl: "Repository",
  status: "Status",
  amount: "Amount",
  currency: "Currency",
  dueDate: "Due date",
  note: "Note",
  body: "Note",
  form: "Form",
};

function stageNote(form: FormData, live: ReturnType<typeof useDeskLive>) {
  const clientId = String(form.get("clientId") ?? "");
  if (!clientId) return () => undefined;
  if (String(form.get("kind") ?? "") === "note") {
    return live.stageNote({
      op: "delete",
      clientId,
      id: String(form.get("id") ?? ""),
    });
  }
  if (!form.has("body")) return () => undefined;
  const body = String(form.get("body") ?? "").trim();
  if (!body) return () => undefined;
  const id = String(form.get("id") ?? "");
  return live.stageNote(
    id ? { op: "edit", clientId, id, body } : { op: "add", clientId, body },
  );
}

export function AdminForm({
  action,
  submitLabel,
  pendingLabel = "Saving",
  danger = false,
  returnTo,
  children,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submitLabel: string;
  pendingLabel?: string;
  danger?: boolean;
  returnTo?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const live = useDeskLive();
  const [state, formAction, pending] = useActionState(
    async (previous: FormState, form: FormData) => {
      const undo = stageNote(form, live);
      const result = await action(previous, form);
      if (result.error || !result.next) undo();
      return result;
    },
    { error: "", fields: {} },
  );
  useEffect(() => {
    if (!state.next) return;
    router.push(state.next);
    router.refresh();
  }, [router, state.next]);
  const fieldErrors = Object.entries(state.fields);
  return (
    <form action={formAction} className="admin-form">
      {returnTo ? (
        <input type="hidden" name="returnTo" value={returnTo} />
      ) : null}
      {children}
      {state.error || fieldErrors.length > 0 ? (
        <div role="alert" className="rounded-md bg-accent px-3 py-2 text-sm">
          {state.error ? <p>{state.error}</p> : null}
          {fieldErrors.length > 0 ? (
            <ul>
              {fieldErrors.map(([key, message]) => (
                <li key={key}>
                  {fieldLabel[key] ?? key}: {message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <Button
        className={danger ? "text-primary" : undefined}
        variant={danger ? "outline" : "default"}
        disabled={pending}
        type="submit"
      >
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
