import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("gates the desk, then signs in, adds a client, marks paid, and logs out", async ({
  page,
}) => {
  const env = JSON.parse(readFileSync("tests/.data/e2e-env.json", "utf8")) as {
    E2E_PASSWORD: string;
    ADMIN_API_KEY: string;
  };
  for (const path of ["/admin/", "/admin/manage/?mode=new&kind=client"]) {
    const response = await page.request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain("/admin/login/");
  }
  expect((await page.request.get("/api/admin/clients/")).status()).toBe(401);
  expect(
    (
      await page.request.post(
        "/api/admin/clients/00000000-0000-4000-8000-000000000000/mark-paid/",
      )
    ).status(),
  ).toBe(401);

  await page.goto("/admin/login/");
  await page.getByLabel("Password").fill("not the password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("#login-error")).toHaveText("Could not sign in.");

  await page.getByLabel("Password").fill(env.E2E_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Clients" }),
  ).toBeVisible();

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({
    path: "docs/admin/desktop-before.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "docs/admin/mobile-before.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByRole("link", { name: "New client" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Sushinaa");
  await page.getByLabel("Contact name").fill("Abu");
  await page.getByLabel("Email").fill("abu@example.com");
  await page.getByLabel("Phone or WhatsApp").fill("+97455550000");
  await page.getByRole("button", { name: "Add client" }).click();
  await expect(page.getByRole("heading", { name: "Sushinaa" })).toBeVisible();

  await page.getByLabel("Amount").fill("1500");
  await page.getByRole("button", { name: "Mark paid" }).click();
  await expect(page.getByText("This client is marked paid.")).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Overview" })
      .getByText("QAR 1,500.00", { exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Payments" }).click();
  await expect(page.getByRole("heading", { name: /1,500\.00/ })).toBeVisible();

  const listed = await page.request.get("/api/admin/clients/?q=Sushinaa", {
    headers: { authorization: `Bearer ${env.ADMIN_API_KEY}` },
  });
  expect(listed.status()).toBe(200);
  const body = (await listed.json()) as {
    clients: { name: string; paidStatus: string }[];
  };
  expect(body.clients[0]?.name).toBe("Sushinaa");
  expect(body.clients[0]?.paidStatus).toBe("paid");

  await page.screenshot({
    path: "docs/admin/desktop-after.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "docs/admin/mobile-after.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  const again = await page.request.get("/admin/", { maxRedirects: 0 });
  expect(again.status()).toBe(307);
});
