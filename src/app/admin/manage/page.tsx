import { notFound } from "next/navigation";
import {
  deleteRecordAction,
  saveClientAction,
  saveNoteAction,
  savePaymentAction,
  saveProjectAction,
} from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/form";
import { Desk } from "@/components/admin/desk";
import { loadDesk, searchFrom } from "@/server/admin/load";
import { getNote, getPayment, getProject } from "@/server/admin/repository";

export const dynamic = "force-dynamic";

const kinds = ["client", "project", "payment", "note"] as const;
const modes = ["new", "edit", "delete"] as const;
type Kind = (typeof kinds)[number];
type Mode = (typeof modes)[number];

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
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
  if (!modes.includes(mode as Mode) || !kinds.includes(kind as Kind)) notFound();
  const desk = await loadDesk(params);
  const clientId = params.get("client") ?? desk.selected?.id ?? "";
  const id = params.get("id") ?? "";
  const client = kind === "client" && mode !== "new" ? desk.selected : clientId ? desk.selected : null;
  if (kind !== "client" && !client) {
    return (
      <Desk {...desk} pane="client">
        <h1>Choose a client first</h1>
        <p>Open a client, then add a {kind}.</p>
      </Desk>
    );
  }
  const project = kind === "project" && id ? await getProject(clientId, id) : null;
  const payment = kind === "payment" && id ? await getPayment(clientId, id) : null;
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

  return (
    <Desk {...desk} pane="client" selected={client ?? desk.selected}>
      <h1>{title[0].toUpperCase() + title.slice(1)}</h1>
      {mode === "delete" ? (
        <AdminForm action={deleteRecordAction} submitLabel={`Delete ${kind}`} pendingLabel="Deleting" danger>
          <input type="hidden" name="csrf" value={desk.session.csrf} />
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="clientId" value={clientId} />
          <input type="hidden" name="id" value={kind === "client" ? client?.id : id} />
          <p>
            {kind === "client"
              ? `Delete ${client?.name}? Projects, payments, and notes for this client are removed too.`
              : "Delete this record? This cannot be undone."}
          </p>
        </AdminForm>
      ) : null}
      {mode !== "delete" && kind === "client" ? (
        <AdminForm action={saveClientAction} submitLabel={mode === "edit" ? "Save client" : "Add client"}>
          <input type="hidden" name="csrf" value={desk.session.csrf} />
          {mode === "edit" ? <input type="hidden" name="id" value={client?.id} /> : null}
          <Field label="Name" name="name" defaultValue={client?.name} required />
          <Field label="Contact name" name="contactName" defaultValue={client?.contactName} />
          <Field label="Email" name="email" type="email" defaultValue={client?.email} />
          <Field label="Phone or WhatsApp" name="phone" type="tel" defaultValue={client?.phone} />
          <Select
            label="Paid status"
            name="paidStatus"
            defaultValue={client?.paidStatus ?? "unpaid"}
            options={[
              ["unpaid", "Unpaid"],
              ["paid", "Paid"],
              ["overdue", "Overdue"],
            ]}
          />
        </AdminForm>
      ) : null}
      {mode !== "delete" && kind === "project" ? (
        <AdminForm action={saveProjectAction} submitLabel={mode === "edit" ? "Save project" : "Add project"}>
          <input type="hidden" name="csrf" value={desk.session.csrf} />
          <input type="hidden" name="clientId" value={clientId} />
          {project ? <input type="hidden" name="id" value={project.id} /> : null}
          <Field label="Name" name="name" defaultValue={project?.name} required />
          <Field label="Live site" name="url" type="url" defaultValue={project?.url} />
          <Field label="Repository" name="repoUrl" type="url" defaultValue={project?.repoUrl} />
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
        <AdminForm action={savePaymentAction} submitLabel={mode === "edit" ? "Save payment" : "Add payment"}>
          <input type="hidden" name="csrf" value={desk.session.csrf} />
          <input type="hidden" name="clientId" value={clientId} />
          {payment ? <input type="hidden" name="id" value={payment.id} /> : null}
          <Field
            label="Amount"
            name="amount"
            inputMode="decimal"
            defaultValue={payment ? (payment.amount / 100).toFixed(2) : ""}
            required
          />
          <Field label="Currency" name="currency" defaultValue={payment?.currency ?? "QAR"} required />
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
          <Field label="Due date" name="dueDate" type="date" defaultValue={payment?.dueDate ?? ""} />
          <label className="admin-field" htmlFor="note">
            <span>Note</span>
            <textarea id="note" name="note" rows={4} defaultValue={payment?.note ?? ""} />
          </label>
        </AdminForm>
      ) : null}
      {mode !== "delete" && kind === "note" ? (
        <AdminForm action={saveNoteAction} submitLabel={mode === "edit" ? "Save note" : "Add note"}>
          <input type="hidden" name="csrf" value={desk.session.csrf} />
          <input type="hidden" name="clientId" value={clientId} />
          {note ? <input type="hidden" name="id" value={note.id} /> : null}
          <label className="admin-field" htmlFor="body">
            <span>Note</span>
            <textarea id="body" name="body" rows={6} required defaultValue={note?.body ?? ""} />
          </label>
        </AdminForm>
      ) : null}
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
    <label className="admin-field" htmlFor={name}>
      <span>{label}</span>
      <input id={name} name={name} type={type} defaultValue={defaultValue} required={required} inputMode={inputMode} />
    </label>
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
    <label className="admin-field" htmlFor={name}>
      <span>{label}</span>
      <select id={name} name={name} defaultValue={defaultValue}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
