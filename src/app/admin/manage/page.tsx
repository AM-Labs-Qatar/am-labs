import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  deleteRecordAction,
  saveClientAction,
  saveNoteAction,
  savePaymentAction,
  saveProjectAction,
} from "@/app/admin/actions";
import { AdminSelect } from "@/domains/admin/ui/admin-select";
import { AdminForm } from "@/domains/admin/ui/form";
import { Desk } from "@/domains/admin/ui/desk";
import { ManageSheet } from "@/domains/admin/ui/manage-sheet";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { loadDesk, searchFrom } from "@/domains/admin/load";
import {
  getClient,
  getNote,
  getPayment,
  getProject,
} from "@/domains/admin/repository";

export const dynamic = "force-dynamic";

const kinds = ["client", "project", "payment", "note"] as const;
const modes = ["new", "edit", "delete"] as const;
type Kind = (typeof kinds)[number];
type Mode = (typeof modes)[number];

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const raw = await searchParams;
  const mode = one(raw.mode);
  const kind = one(raw.kind);
  const title =
    mode === "delete"
      ? `Delete ${kind ?? "record"}`
      : mode === "edit"
        ? `Edit ${kind ?? "record"}`
        : `New ${kind ?? "record"}`;
  return { title: title[0].toUpperCase() + title.slice(1) };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const params = searchFrom(raw);
  const mode = one(raw.mode);
  const kind = one(raw.kind);
  if (!modes.includes(mode as Mode) || !kinds.includes(kind as Kind))
    notFound();
  if (kind === "client" && mode === "edit") {
    const clientId = one(raw.client) ?? one(raw.id);
    if (!clientId) notFound();
    redirect(`/admin/clients/${encodeURIComponent(clientId)}/`);
  }

  const desk = await loadDesk(params);
  const clientId = params.get("client") ?? "";
  const id = params.get("id") ?? "";
  const client = clientId
    ? await getClient(clientId)
    : kind === "client" && id
      ? await getClient(id)
      : null;
  const backHref = client ? `/admin/clients/${client.id}/` : "/admin/clients/";

  if (kind !== "client" && !client) {
    return (
      <Desk {...desk}>
        <ManageSheet
          title="Choose a client first"
          description={`Open a client, then add a ${kind}.`}
          backHref="/admin/clients/"
        >
          <p>Open a client, then add a {kind}.</p>
        </ManageSheet>
      </Desk>
    );
  }

  const project =
    kind === "project" && id ? await getProject(clientId, id) : null;
  const payment =
    kind === "payment" && id ? await getPayment(clientId, id) : null;
  const note = kind === "note" && id ? await getNote(clientId, id) : null;
  if (mode !== "new" && kind === "client" && !client) notFound();
  if (mode !== "new" && kind === "project" && !project) notFound();
  if (mode !== "new" && kind === "payment" && !payment) notFound();
  if (mode !== "new" && kind === "note" && !note) notFound();

  const title =
    mode === "delete"
      ? `Delete ${kind}`
      : mode === "edit"
        ? `Edit ${kind}`
        : `New ${kind}`;
  const heading = title[0].toUpperCase() + title.slice(1);

  return (
    <Desk {...desk}>
      <ManageSheet title={heading} description={heading} backHref={backHref}>
        {mode === "delete" ? (
          <AdminForm
            action={deleteRecordAction}
            submitLabel={`Delete ${kind}`}
            pendingLabel="Deleting"
            danger
            returnTo="clients"
          >
            <input type="hidden" name="csrf" value={desk.session.csrf} />
            <input type="hidden" name="kind" value={kind} />
            <input
              type="hidden"
              name="clientId"
              value={clientId || client?.id || ""}
            />
            <input
              type="hidden"
              name="id"
              value={kind === "client" ? client?.id : id}
            />
            <p>
              {kind === "client"
                ? `Delete ${client?.name}? Projects, payments, and notes for this client are removed too.`
                : "Delete this record? This cannot be undone."}
            </p>
          </AdminForm>
        ) : null}
        {mode !== "delete" && kind === "client" ? (
          <AdminForm
            action={saveClientAction}
            submitLabel="Add client"
            returnTo="clients"
          >
            <input type="hidden" name="csrf" value={desk.session.csrf} />
            <Field label="Name" name="name" required />
            <Field label="Contact name" name="contactName" />
            <Field label="Email" name="email" type="email" />
            <Field label="Phone or WhatsApp" name="phone" type="tel" />
            <Select
              label="Stage"
              name="stage"
              defaultValue="lead"
              options={[
                ["lead", "Lead"],
                ["quoted", "Quoted"],
                ["contracted", "Contracted"],
                ["building", "Building"],
                ["live", "Live"],
                ["closed", "Closed"],
              ]}
            />
            <Select
              label="Contract"
              name="contractStatus"
              defaultValue="none"
              options={[
                ["none", "None"],
                ["sent", "Sent"],
                ["signed", "Signed"],
              ]}
            />
            <Field label="Quotation PDF" name="quoteUrl" />
            <Select
              label="Paid status"
              name="paidStatus"
              defaultValue="unpaid"
              options={[
                ["unpaid", "Unpaid"],
                ["paid", "Paid"],
                ["overdue", "Overdue"],
              ]}
            />
          </AdminForm>
        ) : null}
        {mode !== "delete" && kind === "project" ? (
          <AdminForm
            action={saveProjectAction}
            submitLabel={mode === "edit" ? "Save project" : "Add project"}
            returnTo="clients"
          >
            <input type="hidden" name="csrf" value={desk.session.csrf} />
            <input type="hidden" name="clientId" value={clientId} />
            {project ? (
              <input type="hidden" name="id" value={project.id} />
            ) : null}
            <Field
              label="Name"
              name="name"
              defaultValue={project?.name}
              required
            />
            <Field
              label="Live site"
              name="url"
              type="url"
              defaultValue={project?.url}
            />
            <Field
              label="Repository"
              name="repoUrl"
              type="url"
              defaultValue={project?.repoUrl}
            />
            <Select
              label="Status"
              name="status"
              defaultValue={project?.status ?? "active"}
              options={[
                ["active", "Active"],
                ["paused", "Paused"],
                ["archived", "Archived"],
              ]}
            />
          </AdminForm>
        ) : null}
        {mode !== "delete" && kind === "payment" ? (
          <AdminForm
            action={savePaymentAction}
            submitLabel={mode === "edit" ? "Save payment" : "Add payment"}
            returnTo="clients"
          >
            <input type="hidden" name="csrf" value={desk.session.csrf} />
            <input type="hidden" name="clientId" value={clientId} />
            {payment ? (
              <input type="hidden" name="id" value={payment.id} />
            ) : null}
            <Field
              label="Amount"
              name="amount"
              inputMode="decimal"
              defaultValue={payment ? (payment.amount / 100).toFixed(2) : ""}
              required
            />
            <Field
              label="Currency"
              name="currency"
              defaultValue={payment?.currency ?? "QAR"}
              required
            />
            <Select
              label="Status"
              name="status"
              defaultValue={payment?.status ?? "unpaid"}
              options={[
                ["unpaid", "Unpaid"],
                ["paid", "Paid"],
                ["overdue", "Overdue"],
              ]}
            />
            <Field
              label="Due date"
              name="dueDate"
              type="date"
              defaultValue={payment?.dueDate ?? ""}
            />
            <div className="grid gap-2">
              <Label htmlFor="note">Note</Label>
              <Textarea
                id="note"
                name="note"
                rows={4}
                defaultValue={payment?.note ?? ""}
              />
            </div>
          </AdminForm>
        ) : null}
        {mode !== "delete" && kind === "note" ? (
          <AdminForm
            action={saveNoteAction}
            submitLabel={mode === "edit" ? "Save note" : "Add note"}
            returnTo="clients"
          >
            <input type="hidden" name="csrf" value={desk.session.csrf} />
            <input type="hidden" name="clientId" value={clientId} />
            {note ? <input type="hidden" name="id" value={note.id} /> : null}
            <div className="grid gap-2">
              <Label htmlFor="body">Note</Label>
              <Textarea
                id="body"
                name="body"
                rows={6}
                required
                defaultValue={note?.body ?? ""}
              />
            </div>
          </AdminForm>
        ) : null}
      </ManageSheet>
    </Desk>
  );
}

function Field({
  label,
  name,
  defaultValue = "",
  type = "text",
  required = false,
  inputMode,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  inputMode?: "decimal" | "email" | "tel" | "url";
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        inputMode={inputMode}
      />
    </div>
  );
}

function Select({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: [string, string][];
}) {
  return (
    <AdminSelect
      label={label}
      name={name}
      defaultValue={defaultValue}
      options={options}
    />
  );
}
