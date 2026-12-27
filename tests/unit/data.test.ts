import { beforeEach, describe, expect, it } from "vitest";
import { migrate } from "@/domains/admin/migrate";
import { db } from "@/domains/admin/db";
import {
  clientStats,
  createClient,
  createPayment,
  createProject,
  deleteClient,
  listClients,
  listProjects,
  markClientPaid,
  deskHeadline,
  overviewFromHeadline,
  studioOverview,
} from "@/domains/admin/repository";
import { useTestDb } from "./helpers";

beforeEach(useTestDb);

describe("admin data", () => {
  it("applies the migration once", async () => {
    await migrate(db());
    const versions = await db().execute(
      "SELECT version FROM schema_migrations",
    );
    expect(versions.rows.map((row) => row.version)).toEqual([
      "001_admin",
      "002_client_pipeline",
      "003_client_quote",
      "004_client_intake",
      "005_budget_freeform",
      "006_client_extra",
    ]);
  });

  it("searches, filters, and pages clients, and treats search text as a literal", async () => {
    for (let index = 0; index < 45; index += 1) {
      await createClient({
        name: `Client ${String(index).padStart(2, "0")}`,
        contactName: index === 7 ? "Nora" : "",
        email: index === 7 ? "nora@example.com" : "",
        phone: "",
        paidStatus: index % 2 === 0 ? "paid" : "unpaid",
        stage: "lead",
        contractStatus: "none",
        quoteUrl: "",
      });
    }
    const page = await listClients({
      q: "",
      paidStatus: "",
      limit: 20,
      offset: 20,
    });
    expect(page.total).toBe(45);
    expect(page.clients).toHaveLength(20);
    expect(page.clients[0]?.name).toBe("Client 20");
    const paid = await listClients({
      q: "",
      paidStatus: "paid",
      limit: 50,
      offset: 0,
    });
    expect(paid.total).toBe(23);
    expect(paid.clients.every((client) => client.paidStatus === "paid")).toBe(
      true,
    );
    const found = await listClients({
      q: "nora@example.com",
      paidStatus: "",
      limit: 20,
      offset: 0,
    });
    expect(found.clients.map((client) => client.name)).toEqual(["Client 07"]);
    const injected = await listClients({
      q: "%' OR 1=1 --",
      paidStatus: "",
      limit: 20,
      offset: 0,
    });
    expect(injected.total).toBe(0);
    const named = await listClients({
      q: "",
      paidStatus: "",
      limit: 1,
      offset: 0,
      sort: "name",
      dir: "desc",
    });
    expect(named.clients[0]?.name).toBe("Client 44");
    const plain = await listClients({
      q: "",
      paidStatus: "",
      limit: 1,
      offset: 0,
    });
    expect(plain.clients[0]?.name).toBe("Client 00");
  });

  it("keeps payment stats and removes child rows with the client", async () => {
    const client = await createClient({
      name: "Sushinaa",
      contactName: "Abu",
      email: "abu@example.com",
      phone: "+97455550000",
      paidStatus: "unpaid",
      stage: "lead",
      contractStatus: "none",
      quoteUrl: "",
    });
    await createProject(client.id, {
      name: "Menu",
      url: "https://example.com",
      repoUrl: "",
      status: "active",
    });
    await createPayment(client.id, {
      amount: 150000,
      currency: "QAR",
      status: "unpaid",
      dueDate: "2026-11-01",
      note: "Deposit",
    });
    const before = await clientStats(client.id);
    expect(before.outstanding).toEqual([{ currency: "QAR", amount: 150000 }]);
    expect(before.activeProjects).toBe(1);
    const paid = await markClientPaid(client.id);
    expect(paid?.paidStatus).toBe("paid");
    const after = await clientStats(client.id);
    expect(after.paid).toEqual([{ currency: "QAR", amount: 150000 }]);
    expect(after.lastPayment?.currency).toBe("QAR");
    const recorded = await markClientPaid(client.id, {
      amount: 25000,
      currency: "QAR",
    });
    expect(recorded?.paidStatus).toBe("paid");
    const withReceipt = await clientStats(client.id);
    expect(withReceipt.paid).toEqual([{ currency: "QAR", amount: 175000 }]);
    expect(withReceipt.lastPayment?.amount).toBe(25000);
    expect(await deleteClient(client.id)).toBe(true);
    expect(await listProjects(client.id)).toEqual([]);
  });

  it("compares this month with the previous month from real payment rows", async () => {
    const earlier = await createClient(
      {
        name: "Earlier",
        contactName: "",
        email: "",
        phone: "",
        paidStatus: "paid",
        stage: "lead",
        contractStatus: "none",
        quoteUrl: "",
      },
      "2026-09-01T00:00:00.000Z",
    );
    const current = await createClient(
      {
        name: "Current",
        contactName: "",
        email: "",
        phone: "",
        paidStatus: "unpaid",
        stage: "lead",
        contractStatus: "none",
        quoteUrl: "",
      },
      "2026-10-02T00:00:00.000Z",
    );
    await createProject(
      earlier.id,
      { name: "Site", url: "", repoUrl: "", status: "active" },
      "2026-09-02T00:00:00.000Z",
    );
    await createPayment(
      earlier.id,
      {
        amount: 10000,
        currency: "QAR",
        status: "paid",
        dueDate: null,
        note: "",
      },
      "2026-09-15T12:00:00.000Z",
    );
    await createPayment(
      current.id,
      {
        amount: 20000,
        currency: "QAR",
        status: "paid",
        dueDate: null,
        note: "",
      },
      "2026-10-10T12:00:00.000Z",
    );
    await createPayment(
      current.id,
      {
        amount: 5000,
        currency: "QAR",
        status: "unpaid",
        dueDate: "2026-11-01",
        note: "",
      },
      "2026-10-11T12:00:00.000Z",
    );
    const overview = await studioOverview(new Date("2026-10-16T10:00:00.000Z"));
    expect(overview.paidChange).toEqual({
      current: 20000,
      previous: 10000,
      percent: 100,
    });
    expect(overview.outstanding).toEqual([{ currency: "QAR", amount: 5000 }]);
    expect(overview.series).toHaveLength(30);
    expect(
      overview.series.find((day) => day.date === "2026-10-10")?.amount,
    ).toBe(20000);
    expect(overview.series.reduce((sum, day) => sum + day.amount, 0)).toBe(
      20000,
    );
    expect(overview.clients).toBe(2);
    expect(overview.clientChange).toEqual({
      current: 2,
      previous: 1,
      percent: 100,
    });
    expect(overview.activeProjects).toBe(1);
    expect(overview.activeChange.previous).toBe(1);
    expect(overview.unpaidClients).toBe(1);
  });

  it("loads the clients subtitle without the dashboard series", async () => {
    await migrate(db());
    await createClient({
      name: "Open Co",
      contactName: "A",
      email: "a@example.com",
      phone: "",
      paidStatus: "unpaid",
      stage: "lead",
      contractStatus: "none",
      quoteUrl: "",
    });
    await createClient({
      name: "Paid Co",
      contactName: "B",
      email: "b@example.com",
      phone: "",
      paidStatus: "paid",
      stage: "lead",
      contractStatus: "none",
      quoteUrl: "",
    });
    const headline = await deskHeadline();
    expect(headline).toEqual({ clients: 2, unpaidClients: 1 });
    const overview = overviewFromHeadline(headline);
    expect(overview.clients).toBe(2);
    expect(overview.unpaidClients).toBe(1);
    expect(overview.series).toEqual([]);
    expect(overview.seriesTotal).toBe(0);
  });
});
