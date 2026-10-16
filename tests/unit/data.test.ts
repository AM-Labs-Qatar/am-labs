import { beforeEach, describe, expect, it } from "vitest";
import { migrate } from "@/server/admin/migrate";
import { db } from "@/server/admin/db";
import {
  clientStats,
  createClient,
  createPayment,
  createProject,
  deleteClient,
  listClients,
  listProjects,
  markClientPaid,
} from "@/server/admin/repository";
import { useTestDb } from "./helpers";

beforeEach(useTestDb);

describe("admin data", () => {
  it("applies the migration once", async () => {
    await migrate(db());
    const versions = await db().execute("SELECT version FROM schema_migrations");
    expect(versions.rows.map((row) => row.version)).toEqual(["001_admin"]);
  });

  it("searches, filters, and pages clients, and treats search text as a literal", async () => {
    for (let index = 0; index < 45; index += 1) {
      await createClient({
        name: `Client ${String(index).padStart(2, "0")}`,
        contactName: index === 7 ? "Nora" : "",
        email: index === 7 ? "nora@example.com" : "",
        phone: "",
        paidStatus: index % 2 === 0 ? "paid" : "unpaid",
      });
    }
    const page = await listClients({ q: "", paidStatus: "", limit: 20, offset: 20 });
    expect(page.total).toBe(45);
    expect(page.clients).toHaveLength(20);
    expect(page.clients[0]?.name).toBe("Client 20");
    const paid = await listClients({ q: "", paidStatus: "paid", limit: 50, offset: 0 });
    expect(paid.total).toBe(23);
    expect(paid.clients.every((client) => client.paidStatus === "paid")).toBe(true);
    const found = await listClients({ q: "nora@example.com", paidStatus: "", limit: 20, offset: 0 });
    expect(found.clients.map((client) => client.name)).toEqual(["Client 07"]);
    const injected = await listClients({ q: "%' OR 1=1 --", paidStatus: "", limit: 20, offset: 0 });
    expect(injected.total).toBe(0);
  });

  it("keeps payment stats and removes child rows with the client", async () => {
    const client = await createClient({
      name: "Sushinaa",
      contactName: "Abu",
      email: "abu@example.com",
      phone: "+97455550000",
      paidStatus: "unpaid",
    });
    await createProject(client.id, { name: "Menu", url: "https://example.com", repoUrl: "", status: "active" });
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
    const recorded = await markClientPaid(client.id, { amount: 25000, currency: "QAR" });
    expect(recorded?.paidStatus).toBe("paid");
    const withReceipt = await clientStats(client.id);
    expect(withReceipt.paid).toEqual([{ currency: "QAR", amount: 175000 }]);
    expect(withReceipt.lastPayment?.amount).toBe(25000);
    expect(await deleteClient(client.id)).toBe(true);
    expect(await listProjects(client.id)).toEqual([]);
  });
});
