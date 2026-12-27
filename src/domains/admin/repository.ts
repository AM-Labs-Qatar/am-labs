import { randomUUID } from "node:crypto";
import { database, integer, nullableText, text, type SqlValue } from "./db";
import {
  type Client,
  type ClientInput,
  type ClientStage,
  type ClientStats,
  type ContractStatus,
  type IntakeLocale,
  type Note,
  type PaidStatus,
  type Payment,
  type PaymentInput,
  type Project,
  type ProjectInput,
} from "./model";
import {
  last30Days,
  monthBounds,
  percentChange,
  qatarKey,
  type DayPoint,
  type PeriodChange,
} from "./overview";
import { likeContains } from "./validate";

export type StudioOverview = {
  paid: { currency: string; amount: number }[];
  outstanding: { currency: string; amount: number }[];
  paidChange: PeriodChange;
  activeProjects: number;
  activeChange: PeriodChange;
  clients: number;
  clientChange: PeriodChange;
  unpaidClients: number;
  series: DayPoint[];
  seriesTotal: number;
};

function nowIso(now?: string) {
  return now ?? new Date().toISOString();
}

function mapClient(row: Parameters<typeof text>[0]): Client {
  return {
    id: text(row, "id"),
    name: text(row, "name"),
    contactName: text(row, "contact_name"),
    email: text(row, "email"),
    phone: text(row, "phone"),
    paidStatus: text(row, "paid_status") as PaidStatus,
    stage: text(row, "stage") as ClientStage,
    contractStatus: text(row, "contract_status") as ContractStatus,
    quoteUrl: text(row, "quote_url"),
    idea: text(row, "idea"),
    example: text(row, "example"),
    extra: text(row, "extra"),
    budget: text(row, "budget"),
    locale: text(row, "locale") as IntakeLocale,
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
  };
}

function mapProject(row: Parameters<typeof text>[0]): Project {
  return {
    id: text(row, "id"),
    clientId: text(row, "client_id"),
    name: text(row, "name"),
    url: text(row, "url"),
    repoUrl: text(row, "repo_url"),
    status: text(row, "status") as Project["status"],
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
  };
}

function mapPayment(row: Parameters<typeof text>[0]): Payment {
  return {
    id: text(row, "id"),
    clientId: text(row, "client_id"),
    amount: integer(row, "amount"),
    currency: text(row, "currency"),
    status: text(row, "status") as PaidStatus,
    dueDate: nullableText(row, "due_date"),
    paidAt: nullableText(row, "paid_at"),
    note: text(row, "note"),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
  };
}

function mapNote(row: Parameters<typeof text>[0]): Note {
  return {
    id: text(row, "id"),
    clientId: text(row, "client_id"),
    body: text(row, "body"),
    createdAt: text(row, "created_at"),
    updatedAt: text(row, "updated_at"),
  };
}

function clientOrder(sort?: string, dir?: "asc" | "desc") {
  const direction = dir === "desc" ? "DESC" : "ASC";
  if (sort === "updated") return `updated_at ${direction}, id ASC`;
  if (sort === "contact")
    return `contact_name COLLATE NOCASE ${direction}, id ASC`;
  if (sort === "paid")
    return `paid_status ${direction}, name COLLATE NOCASE ASC, id ASC`;
  if (sort === "stage")
    return `stage ${direction}, name COLLATE NOCASE ASC, id ASC`;
  if (sort === "contract")
    return `contract_status ${direction}, name COLLATE NOCASE ASC, id ASC`;
  if (sort === "name") return `name COLLATE NOCASE ${direction}, id ASC`;
  return "name COLLATE NOCASE ASC, id ASC";
}

const clientWhere = `WHERE (? = '' OR paid_status = ?)
    AND (? = '' OR stage = ?)
    AND (? = '' OR name LIKE ? ESCAPE '\\' OR contact_name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\')`;

const clientColumns =
  "id, name, contact_name, email, phone, paid_status, stage, contract_status, quote_url, idea, example, extra, budget, locale, created_at, updated_at";

const projectColumns =
  "id, client_id, name, url, repo_url, status, created_at, updated_at";

const paymentColumns =
  "id, client_id, amount, currency, status, due_date, paid_at, note, created_at, updated_at";

const statsSumsSql = `SELECT currency,
            SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_minor,
            SUM(CASE WHEN status != 'paid' THEN amount ELSE 0 END) AS outstanding_minor
          FROM payments WHERE client_id = ? GROUP BY currency ORDER BY currency`;

const activeProjectsSql =
  "SELECT COUNT(*) AS count FROM projects WHERE client_id = ? AND status = 'active'";

const lastPaymentSql = `SELECT paid_at, amount, currency FROM payments
          WHERE client_id = ? AND paid_at IS NOT NULL
          ORDER BY paid_at DESC LIMIT 1`;

const projectsSql = `SELECT ${projectColumns}
          FROM projects WHERE client_id = ? ORDER BY name COLLATE NOCASE ASC, id ASC`;

const paymentsSql = `SELECT ${paymentColumns}
          FROM payments WHERE client_id = ? ORDER BY due_date IS NULL, due_date ASC, created_at DESC`;

const notesSql =
  "SELECT id, client_id, body, created_at, updated_at FROM notes WHERE client_id = ? ORDER BY created_at DESC, id DESC";

function mapStats(
  sums: { rows: Parameters<typeof text>[0][] },
  active: { rows: Parameters<typeof text>[0][] },
  last: { rows: Parameters<typeof text>[0][] },
): ClientStats {
  return {
    paid: sums.rows
      .map((row) => ({
        currency: text(row, "currency"),
        amount: integer(row, "paid_minor"),
      }))
      .filter((row) => row.amount > 0),
    outstanding: sums.rows
      .map((row) => ({
        currency: text(row, "currency"),
        amount: integer(row, "outstanding_minor"),
      }))
      .filter((row) => row.amount > 0),
    activeProjects: integer(active.rows[0], "count"),
    lastPayment: last.rows[0]
      ? {
          paidAt: text(last.rows[0], "paid_at"),
          amount: integer(last.rows[0], "amount"),
          currency: text(last.rows[0], "currency"),
        }
      : null,
  };
}

export async function listClients(query: {
  q: string;
  paidStatus: string;
  stage?: string;
  limit: number;
  offset: number;
  sort?: string;
  dir?: "asc" | "desc";
}) {
  const client = await database();
  const pattern = query.q ? likeContains(query.q) : "";
  const stage = query.stage ?? "";
  const args: SqlValue[] = [
    query.paidStatus,
    query.paidStatus,
    stage,
    stage,
    query.q,
    pattern,
    pattern,
    pattern,
    pattern,
  ];
  const [total, rows] = await client.batch(
    [
      { sql: `SELECT COUNT(*) AS count FROM clients ${clientWhere}`, args },
      {
        sql: `SELECT ${clientColumns}
          FROM clients ${clientWhere}
          ORDER BY ${clientOrder(query.sort, query.dir)}
          LIMIT ? OFFSET ?`,
        args: [...args, query.limit, query.offset],
      },
    ],
    "read",
  );
  return {
    clients: rows.rows.map(mapClient),
    total: integer(total.rows[0], "count"),
  };
}

export type ProjectLink = { name: string; url: string };

export async function projectLabels(ids: string[]) {
  const labels = new Map<string, ProjectLink[]>();
  if (ids.length === 0) return labels;
  const client = await database();
  const rows = await client.execute({
    sql: `SELECT client_id, name, url FROM projects
          WHERE client_id IN (${ids.map(() => "?").join(", ")})
          ORDER BY name COLLATE NOCASE ASC, id ASC`,
    args: ids,
  });
  for (const row of rows.rows) {
    const id = text(row, "client_id");
    const links = labels.get(id) ?? [];
    links.push({ name: text(row, "name"), url: text(row, "url") });
    labels.set(id, links);
  }
  return labels;
}

export async function getClient(id: string) {
  const client = await database();
  const result = await client.execute({
    sql: `SELECT ${clientColumns} FROM clients WHERE id = ?`,
    args: [id],
  });
  return result.rows[0] ? mapClient(result.rows[0]) : null;
}

export async function createClient(input: ClientInput, now = nowIso()) {
  const client = await database();
  const id = randomUUID();
  const idea = input.idea ?? "";
  const example = input.example ?? "";
  const extra = input.extra ?? "";
  const budget = input.budget ?? "";
  const locale = input.locale ?? "en";
  await client.execute({
    sql: `INSERT INTO clients (id, name, contact_name, email, phone, paid_status, stage, contract_status, quote_url, idea, example, extra, budget, locale, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      input.name,
      input.contactName,
      input.email,
      input.phone,
      input.paidStatus,
      input.stage,
      input.contractStatus,
      input.quoteUrl,
      idea,
      example,
      extra,
      budget,
      locale,
      now,
      now,
    ],
  });
  return (await getClient(id)) as Client;
}

export async function updateClient(
  id: string,
  patch: Partial<ClientInput>,
  now = nowIso(),
) {
  const current = await getClient(id);
  if (!current) return null;
  const next = {
    name: patch.name ?? current.name,
    contactName: patch.contactName ?? current.contactName,
    email: patch.email ?? current.email,
    phone: patch.phone ?? current.phone,
    paidStatus: patch.paidStatus ?? current.paidStatus,
    stage: patch.stage ?? current.stage,
    contractStatus: patch.contractStatus ?? current.contractStatus,
    quoteUrl: patch.quoteUrl ?? current.quoteUrl,
    idea: patch.idea ?? current.idea,
    example: patch.example ?? current.example,
    extra: patch.extra ?? current.extra,
    budget: patch.budget ?? current.budget,
    locale: patch.locale ?? current.locale,
  };
  const client = await database();
  await client.execute({
    sql: `UPDATE clients
          SET name = ?, contact_name = ?, email = ?, phone = ?, paid_status = ?, stage = ?, contract_status = ?, quote_url = ?, idea = ?, example = ?, extra = ?, budget = ?, locale = ?, updated_at = ?
          WHERE id = ?`,
    args: [
      next.name,
      next.contactName,
      next.email,
      next.phone,
      next.paidStatus,
      next.stage,
      next.contractStatus,
      next.quoteUrl,
      next.idea,
      next.example,
      next.extra,
      next.budget,
      next.locale,
      now,
      id,
    ],
  });
  return getClient(id);
}

export async function deleteClient(id: string) {
  const client = await database();
  const tx = await client.transaction("write");
  try {
    await tx.execute({
      sql: "DELETE FROM notes WHERE client_id = ?",
      args: [id],
    });
    await tx.execute({
      sql: "DELETE FROM payments WHERE client_id = ?",
      args: [id],
    });
    await tx.execute({
      sql: "DELETE FROM projects WHERE client_id = ?",
      args: [id],
    });
    const result = await tx.execute({
      sql: "DELETE FROM clients WHERE id = ?",
      args: [id],
    });
    await tx.commit();
    return result.rowsAffected > 0;
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}

export async function listProjects(clientId: string) {
  const client = await database();
  const result = await client.execute({
    sql: projectsSql,
    args: [clientId],
  });
  return result.rows.map(mapProject);
}

export async function getProject(clientId: string, id: string) {
  const client = await database();
  const result = await client.execute({
    sql: `SELECT ${projectColumns}
          FROM projects WHERE client_id = ? AND id = ?`,
    args: [clientId, id],
  });
  return result.rows[0] ? mapProject(result.rows[0]) : null;
}

export async function createProject(
  clientId: string,
  input: ProjectInput,
  now = nowIso(),
) {
  if (!(await getClient(clientId))) return null;
  const client = await database();
  const id = randomUUID();
  await client.execute({
    sql: `INSERT INTO projects (id, client_id, name, url, repo_url, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      clientId,
      input.name,
      input.url,
      input.repoUrl,
      input.status,
      now,
      now,
    ],
  });
  return getProject(clientId, id);
}

export async function updateProject(
  clientId: string,
  id: string,
  patch: Partial<ProjectInput>,
  now = nowIso(),
) {
  const current = await getProject(clientId, id);
  if (!current) return null;
  const client = await database();
  await client.execute({
    sql: `UPDATE projects SET name = ?, url = ?, repo_url = ?, status = ?, updated_at = ?
          WHERE client_id = ? AND id = ?`,
    args: [
      patch.name ?? current.name,
      patch.url ?? current.url,
      patch.repoUrl ?? current.repoUrl,
      patch.status ?? current.status,
      now,
      clientId,
      id,
    ],
  });
  return getProject(clientId, id);
}

export async function deleteProject(clientId: string, id: string) {
  const client = await database();
  const result = await client.execute({
    sql: "DELETE FROM projects WHERE client_id = ? AND id = ?",
    args: [clientId, id],
  });
  return result.rowsAffected > 0;
}

export async function listPayments(clientId: string) {
  const client = await database();
  const result = await client.execute({
    sql: paymentsSql,
    args: [clientId],
  });
  return result.rows.map(mapPayment);
}

export type StudioPayment = Payment & { clientName: string };

export type DeskHome = {
  clients: number;
  live: number;
  outstanding: { currency: string; amount: number }[];
  overdueCount: number;
  stages: { stage: ClientStage; count: number }[];
  attention: StudioPayment[];
};

const paymentSelect = paymentColumns
  .split(", ")
  .map((column) => `p.${column}`)
  .join(", ");

export async function deskHome(): Promise<DeskHome> {
  const client = await database();
  const [clients, live, outstanding, overdue, stages, attention] =
    await client.batch(
      [
        { sql: "SELECT COUNT(*) AS count FROM clients", args: [] },
        {
          sql: "SELECT COUNT(*) AS count FROM clients WHERE stage = 'live'",
          args: [],
        },
        {
          sql: `SELECT currency, SUM(amount) AS amount
              FROM payments WHERE status != 'paid'
              GROUP BY currency ORDER BY currency`,
          args: [],
        },
        {
          sql: "SELECT COUNT(*) AS count FROM payments WHERE status = 'overdue'",
          args: [],
        },
        {
          sql: `SELECT stage, COUNT(*) AS count FROM clients
              GROUP BY stage ORDER BY
                CASE stage
                  WHEN 'lead' THEN 0 WHEN 'quoted' THEN 1 WHEN 'contracted' THEN 2
                  WHEN 'building' THEN 3 WHEN 'live' THEN 4 ELSE 5 END`,
          args: [],
        },
        {
          sql: `SELECT ${paymentSelect}, c.name AS client_name
              FROM payments p
              JOIN clients c ON c.id = p.client_id
              WHERE p.status != 'paid'
              ORDER BY p.due_date IS NULL, p.due_date ASC, p.created_at DESC
              LIMIT 12`,
          args: [],
        },
      ],
      "read",
    );
  return {
    clients: integer(clients.rows[0], "count"),
    live: integer(live.rows[0], "count"),
    outstanding: outstanding.rows.map((row) => ({
      currency: text(row, "currency"),
      amount: integer(row, "amount"),
    })),
    overdueCount: integer(overdue.rows[0], "count"),
    stages: stages.rows.map((row) => ({
      stage: text(row, "stage") as ClientStage,
      count: integer(row, "count"),
    })),
    attention: attention.rows.map((row) => ({
      ...mapPayment(row),
      clientName: text(row, "client_name"),
    })),
  };
}

export async function listStudioPayments(query: {
  q: string;
  status: string;
  limit: number;
  offset: number;
}) {
  const client = await database();
  const pattern = query.q ? likeContains(query.q) : "";
  const where = `WHERE (? = '' OR p.status = ?)
    AND (? = '' OR c.name LIKE ? ESCAPE '\\' OR p.note LIKE ? ESCAPE '\\')`;
  const args: SqlValue[] = [
    query.status,
    query.status,
    query.q,
    pattern,
    pattern,
  ];
  const [total, rows] = await client.batch(
    [
      {
        sql: `SELECT COUNT(*) AS count
              FROM payments p JOIN clients c ON c.id = p.client_id ${where}`,
        args,
      },
      {
        sql: `SELECT ${paymentSelect}, c.name AS client_name
              FROM payments p
              JOIN clients c ON c.id = p.client_id
              ${where}
              ORDER BY p.due_date IS NULL, p.due_date ASC, p.created_at DESC
              LIMIT ? OFFSET ?`,
        args: [...args, query.limit, query.offset],
      },
    ],
    "read",
  );
  return {
    payments: rows.rows.map((row) => ({
      ...mapPayment(row),
      clientName: text(row, "client_name"),
    })),
    total: integer(total.rows[0], "count"),
  };
}

export async function getPayment(clientId: string, id: string) {
  const client = await database();
  const result = await client.execute({
    sql: `SELECT ${paymentColumns}
          FROM payments WHERE client_id = ? AND id = ?`,
    args: [clientId, id],
  });
  return result.rows[0] ? mapPayment(result.rows[0]) : null;
}

export async function createPayment(
  clientId: string,
  input: PaymentInput,
  now = nowIso(),
) {
  if (!(await getClient(clientId))) return null;
  const client = await database();
  const id = randomUUID();
  const paidAt = input.status === "paid" ? now : null;
  await client.execute({
    sql: `INSERT INTO payments (id, client_id, amount, currency, status, due_date, paid_at, note, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      clientId,
      input.amount,
      input.currency,
      input.status,
      input.dueDate,
      paidAt,
      input.note,
      now,
      now,
    ],
  });
  return getPayment(clientId, id);
}

export async function updatePayment(
  clientId: string,
  id: string,
  patch: Partial<PaymentInput>,
  now = nowIso(),
) {
  const current = await getPayment(clientId, id);
  if (!current) return null;
  const status = patch.status ?? current.status;
  const paidAt = status === "paid" ? (current.paidAt ?? now) : null;
  const client = await database();
  await client.execute({
    sql: `UPDATE payments
          SET amount = ?, currency = ?, status = ?, due_date = ?, paid_at = ?, note = ?, updated_at = ?
          WHERE client_id = ? AND id = ?`,
    args: [
      patch.amount ?? current.amount,
      patch.currency ?? current.currency,
      status,
      patch.dueDate === undefined ? current.dueDate : patch.dueDate,
      paidAt,
      patch.note ?? current.note,
      now,
      clientId,
      id,
    ],
  });
  return getPayment(clientId, id);
}

export async function deletePayment(clientId: string, id: string) {
  const client = await database();
  const result = await client.execute({
    sql: "DELETE FROM payments WHERE client_id = ? AND id = ?",
    args: [clientId, id],
  });
  return result.rowsAffected > 0;
}

export async function listNotes(clientId: string) {
  const client = await database();
  const result = await client.execute({
    sql: notesSql,
    args: [clientId],
  });
  return result.rows.map(mapNote);
}

export async function getNote(clientId: string, id: string) {
  const client = await database();
  const result = await client.execute({
    sql: "SELECT id, client_id, body, created_at, updated_at FROM notes WHERE client_id = ? AND id = ?",
    args: [clientId, id],
  });
  return result.rows[0] ? mapNote(result.rows[0]) : null;
}

export async function createNote(
  clientId: string,
  body: string,
  now = nowIso(),
) {
  if (!(await getClient(clientId))) return null;
  const client = await database();
  const id = randomUUID();
  await client.execute({
    sql: "INSERT INTO notes (id, client_id, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    args: [id, clientId, body, now, now],
  });
  return getNote(clientId, id);
}

export async function updateNote(
  clientId: string,
  id: string,
  body: string,
  now = nowIso(),
) {
  const client = await database();
  const result = await client.execute({
    sql: "UPDATE notes SET body = ?, updated_at = ? WHERE client_id = ? AND id = ?",
    args: [body, now, clientId, id],
  });
  if (result.rowsAffected === 0) return null;
  return getNote(clientId, id);
}

export async function deleteNote(clientId: string, id: string) {
  const client = await database();
  const result = await client.execute({
    sql: "DELETE FROM notes WHERE client_id = ? AND id = ?",
    args: [clientId, id],
  });
  return result.rowsAffected > 0;
}

export async function clientStats(clientId: string): Promise<ClientStats> {
  const client = await database();
  const [sums, active, last] = await client.batch(
    [
      { sql: statsSumsSql, args: [clientId] },
      { sql: activeProjectsSql, args: [clientId] },
      { sql: lastPaymentSql, args: [clientId] },
    ],
    "read",
  );
  return mapStats(sums, active, last);
}

export async function loadClientDetail(clientId: string) {
  const client = await database();
  const [sums, active, last, projects, payments, notes] = await client.batch(
    [
      { sql: statsSumsSql, args: [clientId] },
      { sql: activeProjectsSql, args: [clientId] },
      { sql: lastPaymentSql, args: [clientId] },
      { sql: projectsSql, args: [clientId] },
      { sql: paymentsSql, args: [clientId] },
      { sql: notesSql, args: [clientId] },
    ],
    "read",
  );
  return {
    stats: mapStats(sums, active, last),
    projects: projects.rows.map(mapProject),
    payments: payments.rows.map(mapPayment),
    notes: notes.rows.map(mapNote),
  };
}

function moneyRows(rows: { currency: string; amount: number }[]) {
  const listed = rows.filter((row) => row.amount > 0);
  if (listed.some((row) => row.currency === "QAR")) return listed;
  return [{ currency: "QAR", amount: 0 }, ...listed];
}

async function sumPayments(statusSql: string, from?: string, to?: string) {
  const client = await database();
  const ranged = from != null && to != null;
  const result = await client.execute({
    sql: `SELECT currency, COALESCE(SUM(amount), 0) AS amount FROM payments
          WHERE ${statusSql} ${ranged ? "AND paid_at >= ? AND paid_at < ?" : ""}
          GROUP BY currency ORDER BY currency`,
    args: ranged ? [from, to] : [],
  });
  return result.rows.map((row) => ({
    currency: text(row, "currency"),
    amount: integer(row, "amount"),
  }));
}

async function countOf(sql: string, args: SqlValue[] = []) {
  const client = await database();
  const result = await client.execute({ sql, args });
  return integer(result.rows[0], "count");
}

const emptyChange: PeriodChange = { current: 0, previous: 0, percent: null };

/** Counts used by the Clients subtitle without the dashboard query fan-out. */
export async function deskHeadline(): Promise<
  Pick<StudioOverview, "clients" | "unpaidClients">
> {
  const [clients, unpaidClients] = await Promise.all([
    countOf("SELECT COUNT(*) AS count FROM clients"),
    countOf(
      "SELECT COUNT(*) AS count FROM clients WHERE paid_status != 'paid'",
    ),
  ]);
  return { clients, unpaidClients };
}

export function overviewFromHeadline(
  headline: Pick<StudioOverview, "clients" | "unpaidClients">,
): StudioOverview {
  return {
    paid: [{ currency: "QAR", amount: 0 }],
    outstanding: [{ currency: "QAR", amount: 0 }],
    paidChange: emptyChange,
    activeProjects: 0,
    activeChange: emptyChange,
    clients: headline.clients,
    clientChange: { ...emptyChange, current: headline.clients },
    unpaidClients: headline.unpaidClients,
    series: [],
    seriesTotal: 0,
  };
}

export async function studioOverview(
  now = new Date(),
): Promise<StudioOverview> {
  const months = monthBounds(now);
  const window = last30Days(now);
  const [
    paid,
    outstanding,
    paidThis,
    paidLast,
    activeProjects,
    activeBefore,
    clients,
    clientsBefore,
    unpaidClients,
    seriesRows,
  ] = await Promise.all([
    sumPayments("status = 'paid'"),
    sumPayments("status != 'paid'"),
    sumPayments(
      "status = 'paid' AND currency = 'QAR'",
      months.thisStart,
      months.nextStart,
    ),
    sumPayments(
      "status = 'paid' AND currency = 'QAR'",
      months.previousStart,
      months.thisStart,
    ),
    countOf("SELECT COUNT(*) AS count FROM projects WHERE status = 'active'"),
    countOf(
      "SELECT COUNT(*) AS count FROM projects WHERE status = 'active' AND created_at < ?",
      [months.thisStart],
    ),
    countOf("SELECT COUNT(*) AS count FROM clients"),
    countOf("SELECT COUNT(*) AS count FROM clients WHERE created_at < ?", [
      months.thisStart,
    ]),
    countOf(
      "SELECT COUNT(*) AS count FROM clients WHERE paid_status != 'paid'",
    ),
    database().then((client) =>
      client.execute({
        sql: `SELECT paid_at, amount FROM payments
                WHERE status = 'paid' AND currency = 'QAR' AND paid_at >= ? AND paid_at < ?`,
        args: [window.from, window.to],
      }),
    ),
  ]);
  const series = window.days.map((day) => ({ ...day }));
  const byDate = new Map(series.map((day) => [day.date, day]));
  for (const row of seriesRows.rows) {
    const point = byDate.get(qatarKey(text(row, "paid_at")));
    if (point) point.amount += integer(row, "amount");
  }
  const paidNow = paidThis.find((row) => row.currency === "QAR")?.amount ?? 0;
  const paidThen = paidLast.find((row) => row.currency === "QAR")?.amount ?? 0;
  return {
    paid: moneyRows(paid),
    outstanding: moneyRows(outstanding),
    paidChange: {
      current: paidNow,
      previous: paidThen,
      percent: percentChange(paidNow, paidThen),
    },
    activeProjects,
    activeChange: {
      current: activeProjects,
      previous: activeBefore,
      percent: percentChange(activeProjects, activeBefore),
    },
    clients,
    clientChange: {
      current: clients,
      previous: clientsBefore,
      percent: percentChange(clients, clientsBefore),
    },
    unpaidClients,
    series,
    seriesTotal: series.reduce((sum, day) => sum + day.amount, 0),
  };
}

export async function markClientPaid(
  id: string,
  receipt?: { amount: number; currency: string },
  now = nowIso(),
) {
  const current = await getClient(id);
  if (!current) return null;
  const client = await database();
  const tx = await client.transaction("write");
  try {
    if (receipt) {
      await tx.execute({
        sql: `INSERT INTO payments (id, client_id, amount, currency, status, due_date, paid_at, note, created_at, updated_at)
              VALUES (?, ?, ?, ?, 'paid', NULL, ?, '', ?, ?)`,
        args: [
          randomUUID(),
          id,
          receipt.amount,
          receipt.currency,
          now,
          now,
          now,
        ],
      });
    } else {
      await tx.execute({
        sql: `UPDATE payments SET status = 'paid', paid_at = COALESCE(paid_at, ?), updated_at = ?
              WHERE client_id = ? AND status != 'paid'`,
        args: [now, now, id],
      });
    }
    await tx.execute({
      sql: "UPDATE clients SET paid_status = 'paid', updated_at = ? WHERE id = ?",
      args: [now, id],
    });
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
  return getClient(id);
}
