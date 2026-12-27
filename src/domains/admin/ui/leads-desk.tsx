import { DeskShell } from "@/domains/admin/ui/desk-shell";
import { budgetLabel } from "@/domains/intake/validate";
import { adminPath, formatWhen, whatsappHref } from "@/domains/admin/format";
import type { Client } from "@/domains/admin/model";
import type { Session } from "@/domains/admin/auth/session";

export function LeadsDesk({
  session,
  clients,
  total,
}: {
  session: Session;
  clients: Client[];
  total: number;
}) {
  return (
    <DeskShell csrf={session.csrf} section="leads" sectionLabel="Leads">
      <main className="desk-page">
        <div className="desk-toolbar">
          <div>
            <h1 className="desk-title">Leads</h1>
            <p className="desk-subtitle">
              {total === 0
                ? "No open leads."
                : `${total} open lead${total === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>
        <div className="desk-card">
          {clients.length === 0 ? (
            <p className="desk-empty">New intake chats will show up here.</p>
          ) : (
            <div className="desk-table-wrap">
              <table className="desk-table">
                <thead>
                  <tr>
                    <th scope="col">Idea</th>
                    <th scope="col">Budget</th>
                    <th scope="col">WhatsApp</th>
                    <th scope="col">Lang</th>
                    <th scope="col">Received</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => {
                    const wa = whatsappHref(client.phone);
                    const href = adminPath(`/admin/clients/${client.id}/`, {});
                    return (
                      <tr key={client.id}>
                        <td>
                          <a className="desk-row-name" href={href}>
                            {client.idea || client.name}
                          </a>
                          {client.example ? (
                            <p className="desk-row-meta">{client.example}</p>
                          ) : null}
                        </td>
                        <td className="desk-row-meta">
                          {budgetLabel(client.budget) || "—"}
                        </td>
                        <td className="desk-row-meta">
                          {wa ? (
                            <a
                              href={wa}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {client.phone}
                            </a>
                          ) : (
                            client.phone || "—"
                          )}
                        </td>
                        <td className="desk-row-meta">
                          {client.locale.toUpperCase()}
                        </td>
                        <td className="desk-row-meta">
                          {formatWhen(client.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </DeskShell>
  );
}
