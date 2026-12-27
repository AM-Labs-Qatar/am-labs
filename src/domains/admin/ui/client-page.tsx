import { markPaidFormAction, saveClientAction } from "@/app/admin/actions";
import { AdminSelect } from "@/domains/admin/ui/admin-select";
import { DeskShell } from "@/domains/admin/ui/desk-shell";
import { AdminForm } from "@/domains/admin/ui/form";
import {
  ContractBadge,
  PaidBadge,
  StageBadge,
} from "@/domains/admin/ui/status-badge";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { budgetLabel } from "@/domains/intake/validate";
import {
  adminPath,
  formatMoney,
  formatWhen,
  whatsappHref,
} from "@/domains/admin/format";
import type {
  Client,
  ClientStats,
  Note,
  Payment,
  Project,
} from "@/domains/admin/model";
import type { Session } from "@/domains/admin/auth/session";
import { FileText } from "lucide-react";

function manageHref(query: {
  mode: "new" | "edit" | "delete";
  kind: "client" | "project" | "payment" | "note";
  client?: string;
  id?: string;
}) {
  return adminPath("/admin/manage/", {
    mode: query.mode,
    kind: query.kind,
    client: query.client,
    id: query.id,
  });
}

function MoneyLines({
  rows,
  empty,
}: {
  rows: { currency: string; amount: number }[];
  empty: string;
}) {
  if (rows.length === 0) return <p className="desk-row-meta">{empty}</p>;
  return (
    <ul className="desk-links">
      {rows.map((row) => (
        <li key={row.currency}>{formatMoney(row.amount, row.currency)}</li>
      ))}
    </ul>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="desk-field">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
      />
    </div>
  );
}

function RowActions({
  editHref,
  deleteHref,
}: {
  editHref: string;
  deleteHref: string;
}) {
  return (
    <div className="desk-actions">
      <a className="desk-action-text" href={editHref}>
        Edit
      </a>
      <a className="desk-action-text" href={deleteHref}>
        Delete
      </a>
    </div>
  );
}

export function ClientPage({
  session,
  client,
  stats,
  projects,
  payments,
  notes,
}: {
  session: Session;
  client: Client;
  stats: ClientStats;
  projects: Project[];
  payments: Payment[];
  notes: Note[];
}) {
  return (
    <DeskShell csrf={session.csrf} section="clients" sectionLabel={client.name}>
      <main id="main" className="desk-content">
        <p className="desk-back">
          <a
            href={client.stage === "lead" ? "/admin/leads/" : "/admin/clients/"}
          >
            ← {client.stage === "lead" ? "Leads" : "Clients"}
          </a>
        </p>
        <div className="desk-heading">
          <div className="desk-title-row">
            <h1>{client.name}</h1>
            <div className="desk-badge-row">
              <StageBadge value={client.stage} />
              <ContractBadge value={client.contractStatus} />
              <PaidBadge value={client.paidStatus} />
            </div>
          </div>
        </div>

        {client.idea ? (
          <section className="desk-block" aria-label="Intake">
            <h2 className="desk-section-title">Intake</h2>
            <div className="desk-card desk-card-pad">
              <dl className="desk-intake">
                <div>
                  <dt>Idea</dt>
                  <dd>{client.idea}</dd>
                </div>
                <div>
                  <dt>Example</dt>
                  <dd>{client.example || "—"}</dd>
                </div>
                <div>
                  <dt>Anything else to know</dt>
                  <dd>{client.extra || "—"}</dd>
                </div>
                <div>
                  <dt>Budget</dt>
                  <dd>{budgetLabel(client.budget) || "—"}</dd>
                </div>
                <div>
                  <dt>WhatsApp</dt>
                  <dd>
                    {whatsappHref(client.phone) ? (
                      <a
                        href={whatsappHref(client.phone)!}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {client.phone}
                      </a>
                    ) : (
                      client.phone || "—"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Language</dt>
                  <dd>{client.locale === "ar" ? "Arabic" : "English"}</dd>
                </div>
              </dl>
            </div>
          </section>
        ) : null}

        {client.quoteUrl || projects.some((project) => project.url) ? (
          <ul className="desk-links desk-links-inline">
            {client.quoteUrl ? (
              <li>
                <a
                  href={client.quoteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileText size={14} aria-hidden="true" />
                  Quotation PDF
                </a>
              </li>
            ) : null}
            {projects
              .filter((project) => project.url)
              .map((project) => (
                <li key={project.id}>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {project.name}
                  </a>
                </li>
              ))}
          </ul>
        ) : null}

        <section className="desk-block" aria-label="Details">
          <h2 className="desk-section-title">Details</h2>
          <div className="desk-card desk-card-pad">
            <AdminForm action={saveClientAction} submitLabel="Save">
              <input type="hidden" name="csrf" value={session.csrf} />
              <input type="hidden" name="id" value={client.id} />
              <div className="desk-form-grid">
                <Field
                  label="Name"
                  name="name"
                  defaultValue={client.name}
                  required
                />
                <Field
                  label="Contact"
                  name="contactName"
                  defaultValue={client.contactName}
                />
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  defaultValue={client.email}
                />
                <Field
                  label="Phone"
                  name="phone"
                  type="tel"
                  defaultValue={client.phone}
                />
                <Field
                  label="Quotation PDF"
                  name="quoteUrl"
                  defaultValue={client.quoteUrl}
                />
                <AdminSelect
                  label="Stage"
                  name="stage"
                  defaultValue={client.stage}
                  options={[
                    ["lead", "Lead"],
                    ["quoted", "Quoted"],
                    ["contracted", "Contracted"],
                    ["building", "Building"],
                    ["live", "Live"],
                    ["closed", "Closed"],
                  ]}
                />
                <AdminSelect
                  label="Contract"
                  name="contractStatus"
                  defaultValue={client.contractStatus}
                  options={[
                    ["none", "None"],
                    ["sent", "Sent"],
                    ["signed", "Signed"],
                  ]}
                />
                <AdminSelect
                  label="Paid"
                  name="paidStatus"
                  defaultValue={client.paidStatus}
                  options={[
                    ["unpaid", "Unpaid"],
                    ["paid", "Paid"],
                    ["overdue", "Overdue"],
                  ]}
                />
              </div>
            </AdminForm>
            <div className="desk-money-row">
              <div>
                <p className="desk-section-title">Paid</p>
                <MoneyLines rows={stats.paid} empty="None" />
              </div>
              <div>
                <p className="desk-section-title">Outstanding</p>
                <MoneyLines rows={stats.outstanding} empty="None" />
              </div>
              {client.paidStatus !== "paid" ? (
                <form action={markPaidFormAction} className="desk-mark-paid">
                  <input type="hidden" name="csrf" value={session.csrf} />
                  <input type="hidden" name="clientId" value={client.id} />
                  <input type="hidden" name="returnTo" value="clients" />
                  <Label htmlFor="amount-paid">Mark paid</Label>
                  <div className="desk-mark-paid-row">
                    <Input
                      id="amount-paid"
                      name="amount"
                      inputMode="decimal"
                      autoComplete="off"
                      required
                      aria-describedby="amount-paid-currency"
                    />
                    <span id="amount-paid-currency" className="desk-row-meta">
                      QAR
                    </span>
                    <Button type="submit" size="sm">
                      Save
                    </Button>
                  </div>
                </form>
              ) : null}
            </div>
          </div>
        </section>

        <section className="desk-block" aria-label="Projects">
          <div className="desk-section-head">
            <h2 className="desk-section-title">Projects</h2>
            <a
              className="desk-text-link"
              href={manageHref({
                mode: "new",
                kind: "project",
                client: client.id,
              })}
            >
              Add
            </a>
          </div>
          <div className="desk-card">
            {projects.length === 0 ? (
              <p className="desk-empty">No projects.</p>
            ) : (
              <div className="desk-table-wrap">
                <table className="desk-table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Status</th>
                      <th scope="col">URL</th>
                      <th scope="col" className="desk-col-actions">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project.id}>
                        <td>{project.name}</td>
                        <td className="desk-row-meta">{project.status}</td>
                        <td>
                          {project.url ? (
                            <a
                              className="desk-text-link"
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {project.url.replace(/^https?:\/\//, "")}
                            </a>
                          ) : null}
                        </td>
                        <td className="desk-col-actions">
                          <RowActions
                            editHref={manageHref({
                              mode: "edit",
                              kind: "project",
                              client: client.id,
                              id: project.id,
                            })}
                            deleteHref={manageHref({
                              mode: "delete",
                              kind: "project",
                              client: client.id,
                              id: project.id,
                            })}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section className="desk-block" aria-label="Payments">
          <div className="desk-section-head">
            <h2 className="desk-section-title">Payments</h2>
            <a
              className="desk-text-link"
              href={manageHref({
                mode: "new",
                kind: "payment",
                client: client.id,
              })}
            >
              Add
            </a>
          </div>
          <div className="desk-card">
            {payments.length === 0 ? (
              <p className="desk-empty">No payments.</p>
            ) : (
              <div className="desk-table-wrap">
                <table className="desk-table">
                  <thead>
                    <tr>
                      <th scope="col">Amount</th>
                      <th scope="col">Status</th>
                      <th scope="col">Due</th>
                      <th scope="col">Note</th>
                      <th scope="col" className="desk-col-actions">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td>{formatMoney(payment.amount, payment.currency)}</td>
                        <td>
                          <PaidBadge value={payment.status} />
                        </td>
                        <td className="desk-row-meta">
                          {payment.dueDate || ""}
                        </td>
                        <td className="desk-row-meta">{payment.note}</td>
                        <td className="desk-col-actions">
                          <RowActions
                            editHref={manageHref({
                              mode: "edit",
                              kind: "payment",
                              client: client.id,
                              id: payment.id,
                            })}
                            deleteHref={manageHref({
                              mode: "delete",
                              kind: "payment",
                              client: client.id,
                              id: payment.id,
                            })}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section className="desk-block" aria-label="Notes">
          <div className="desk-section-head">
            <h2 className="desk-section-title">Notes</h2>
            <a
              className="desk-text-link"
              href={manageHref({
                mode: "new",
                kind: "note",
                client: client.id,
              })}
            >
              Add
            </a>
          </div>
          <div className="desk-card">
            {notes.length === 0 ? (
              <p className="desk-empty">No notes.</p>
            ) : (
              <ul className="desk-note-list">
                {notes.map((note) => (
                  <li key={note.id}>
                    <div>
                      <p>{note.body}</p>
                      <p className="desk-row-meta">
                        {formatWhen(note.createdAt)}
                      </p>
                    </div>
                    <RowActions
                      editHref={manageHref({
                        mode: "edit",
                        kind: "note",
                        client: client.id,
                        id: note.id,
                      })}
                      deleteHref={manageHref({
                        mode: "delete",
                        kind: "note",
                        client: client.id,
                        id: note.id,
                      })}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <p className="desk-danger-row">
          <a
            href={manageHref({
              mode: "delete",
              kind: "client",
              client: client.id,
              id: client.id,
            })}
          >
            Delete client
          </a>
        </p>
      </main>
    </DeskShell>
  );
}
