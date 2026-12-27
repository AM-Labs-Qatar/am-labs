import { DeskShell } from "@/domains/admin/ui/desk-shell";
import { PaidBadge } from "@/domains/admin/ui/status-badge";
import { adminPath, formatMoney } from "@/domains/admin/format";
import type { StudioPayment } from "@/domains/admin/repository";
import type { Session } from "@/domains/admin/auth/session";
const statusFilters = [
  ["", "All"],
  ["unpaid", "Unpaid"],
  ["overdue", "Overdue"],
  ["paid", "Paid"],
] as const;

function paymentsHref(
  query: { q: string; status: string; page: number; per: number },
  extra: Partial<typeof query> = {},
) {
  const next = { ...query, ...extra };
  return adminPath("/admin/payments/", {
    q: next.q || undefined,
    status: next.status || undefined,
    page: next.page > 1 ? String(next.page) : undefined,
    per: next.per !== 25 ? String(next.per) : undefined,
  });
}

export function PaymentsDesk({
  session,
  payments,
  total,
  query,
}: {
  session: Session;
  payments: StudioPayment[];
  total: number;
  query: {
    q: string;
    status: string;
    page: number;
    per: number;
    limit: number;
    offset: number;
  };
}) {
  const pages = Math.max(1, Math.ceil(total / query.limit));
  const from = total === 0 ? 0 : query.offset + 1;
  const to = Math.min(query.offset + payments.length, total);
  const here = (extra: Partial<typeof query> = {}) =>
    paymentsHref(query, extra);

  return (
    <DeskShell csrf={session.csrf} section="payments" sectionLabel="Payments">
      <main id="main" className="desk-content">
        <div className="desk-heading">
          <h1>Payments</h1>
        </div>
        <div className="desk-toolbar">
          <form
            method="get"
            action="/admin/payments/"
            className="desk-search"
            style={{ display: "contents" }}
          >
            {query.status ? (
              <input type="hidden" name="status" value={query.status} />
            ) : null}
            {query.per !== 25 ? (
              <input type="hidden" name="per" value={String(query.per)} />
            ) : null}
            <input
              type="search"
              name="q"
              defaultValue={query.q}
              placeholder="Search client or note"
              aria-label="Search payments"
            />
          </form>
          <nav className="desk-filters" aria-label="Payment status">
            {statusFilters.map(([value, label]) => {
              const current = (query.status || "") === value;
              return (
                <a
                  key={label}
                  href={here({ status: value, page: 1 })}
                  aria-current={current ? "page" : undefined}
                >
                  {label}
                </a>
              );
            })}
          </nav>
        </div>
        <div className="desk-card">
          {payments.length === 0 ? (
            <p className="desk-empty">
              {query.q || query.status
                ? "No payments match this filter."
                : "No payments yet. Add them from a client."}
            </p>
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
                  {payments.map((payment) => (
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
          {pages > 1 ? (
            <div className="desk-pager">
              <p>
                {from}-{to} of {total}
              </p>
              <nav className="flex items-center gap-4" aria-label="Pages">
                {query.page > 1 ? (
                  <a href={here({ page: query.page - 1 })}>Previous</a>
                ) : (
                  <span aria-disabled="true">Previous</span>
                )}
                {query.page < pages ? (
                  <a href={here({ page: query.page + 1 })}>Next</a>
                ) : (
                  <span aria-disabled="true">Next</span>
                )}
              </nav>
            </div>
          ) : null}
        </div>
      </main>
    </DeskShell>
  );
}
