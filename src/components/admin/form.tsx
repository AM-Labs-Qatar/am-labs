"use client";

import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/server/admin/model";

const fieldLabel: Record<string, string> = {
  name: "Name",
  contactName: "Contact name",
  email: "Email",
  phone: "Phone",
  paidStatus: "Paid status",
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

export function AdminForm({
  action,
  submitLabel,
  pendingLabel = "Saving",
  danger = false,
  children,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submitLabel: string;
  pendingLabel?: string;
  danger?: boolean;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, { error: "", fields: {} });
  const fieldErrors = Object.entries(state.fields);
  return (
    <form action={formAction} className="admin-form">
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
      <Button className={danger ? "text-primary" : undefined} variant={danger ? "outline" : "default"} disabled={pending} type="submit">
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
