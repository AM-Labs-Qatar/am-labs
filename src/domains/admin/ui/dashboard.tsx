import { DeskShell } from "@/domains/admin/ui/desk-shell";
import { PaidBadge, StageBadge } from "@/domains/admin/ui/status-badge";
import { formatMoney } from "@/domains/admin/format";
import type { DeskHome } from "@/domains/admin/repository";
import type { Session } from "@/domains/admin/auth/session";

function moneyLine(rows: { currency: string; amount: number }[]) {
  if (rows.length === 0) return "0";
  return rows.map((row) => formatMoney(row.amount, row.currency)).join(" · ");
}

export function Dashboard({
  session,
  home,
}: {
  session: Session;
  home: DeskHome;
}) {
  return (
    <DeskShell csrf={session.csrf} section="dashboard" sectionLabel="Dashboard">
      <main id="main" className="desk-content">
        <div className="desk-heading">
          <h1>Dashboard</h1>
        </div>
        <div className="desk-stats">
          <div className="desk-stat">
            <span>Clients</span>
            <strong>{home.clients}</strong>
          </div>
          <div className="desk-stat">
            <span>Live</span>
            <strong>{home.live}</strong>
          </div>
          <div className="desk-stat">
            <span>Outstanding</span>
            <strong>{moneyLine(home.outstanding)}</strong>
          </div>
          <div
            className="desk-stat"
            data-tone={home.overdueCount > 0 ? "warn" : undefined}
          >
            <span>Overdue</span>
            <strong>{home.overdueCount}</strong>
          </div>
        </div>
        {home.stages.length > 0 ? (
          <div style={{ marginBottom: 14 }}>
            <p className="desk-section-title">Pipeline</p>
            <div className="desk-card">
              <div className="desk-table-wrap">
                <table className="desk-table">
                  <thead>
                    <tr>
                      <th scope="col">Stage</th>
                      <th scope="col">Clients</th>
                    </tr>
                  </thead>
                  <tbody>
                    {home.stages.map((row) => (
                      <tr key={row.stage}>
                        <td>
                          <a href={`/admin/clients/?stage=${row.stage}`}>
                            <StageBadge value={row.stage} />
                          </a>
                        </td>
                        <td>{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
        <p className="desk-section-title">Open payments</p>
        <div className="desk-card">
          {home.attention.length === 0 ? (
            <p className="desk-empty">No open payments.</p>
          ) : (
            <div className="desk-table-wrap">
              <table className="desk-table">
                <thead>
                  <tr>
                    <th scope="col">Client</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Status</th>
                    <th scope="col">Due</th>
                    <th scope="col">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {home.attention.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        <a
                          className="desk-row-name"
                          href={`/admin/clients/${payment.clientId}/`}
                        >
                          {payment.clientName}
                        </a>
                      </td>
                      <td>{formatMoney(payment.amount, payment.currency)}</td>
                      <td>
                        <PaidBadge value={payment.status} />
                      </td>
                      <td className="desk-row-meta">{payment.dueDate || ""}</td>
                      <td className="desk-row-meta">{payment.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </DeskShell>
  );
}
