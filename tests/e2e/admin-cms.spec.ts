import crypto from "node:crypto";
import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.ADMIN_SEED_EMAIL ?? "admin@kiswah-mobiles.pk";
const ADMIN_PASSWORD =
  process.env.ADMIN_SEED_PASSWORD ?? "ChangeMeStrongPass123!";
const SHOP_ADDRESS =
  "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi";

test.describe("Admin CMS authentication, product CRUD, receipt verification & COD slip", () => {
  test("redirects unauthenticated /admin, signs in, verifies 200+ catalog CRUD, payment verify & COD slip", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. Unauthenticated access to /admin redirects to /admin/login
    await page.goto("/admin");
    await page.waitForURL(/\/admin\/login/);

    await page.locator("#admin-email").fill(ADMIN_EMAIL);
    await page.locator("#admin-password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /Sign In to Admin CMS/i }).click();
    await page.waitForURL(/\/admin$/);

    await expect(
      page.getByRole("heading", { name: /Dashboard Overview/i }),
    ).toBeVisible();
    await expect(page.getByText("Total Revenue")).toBeVisible();
    await expect(page.getByText("Total Orders")).toBeVisible();

    // 2. Verify 200+ seeded products & create -> edit -> duplicate -> delete
    await page.goto("/admin/products");
    const productsHeading = page.locator("h1");
    await expect(productsHeading).toContainText(/Products \(\d+/);
    const headingText = await productsHeading.innerText();
    const countMatch = headingText.match(/Products \(([\d,]+)\)/);
    const totalCount = Number((countMatch?.[1] ?? "0").replace(/,/g, ""));
    expect(totalCount).toBeGreaterThanOrEqual(200);

    await page.getByRole("link", { name: /Add Product/i }).click();
    await page.waitForURL(/\/admin\/products\/new/);

    const uniqueId = Date.now();
    const productTitle = `E2E Smoke Charger ${uniqueId}`;
    await page.locator("#prod-title").fill(productTitle);
    await page
      .locator("#prod-short")
      .fill("Official 65W GaN fast charger for Karachi mobile devices.");
    await page
      .locator("#prod-desc")
      .fill(
        "Genuine 65W GaN USB-C PD fast charger with 1-year official warranty at Kiswah-Mobiles.PK.",
      );

    await page.getByRole("button", { name: /Create Product/i }).click();
    await page.waitForURL(/\/admin\/products\/[a-z0-9]+$/i);
    await expect(page.locator("h1")).toContainText(productTitle);

    const createdProductUrl = page.url();

    // Edit and save
    await page
      .locator("#prod-short")
      .fill("Updated 65W GaN fast charger with official Kiswah warranty.");
    await page.getByRole("button", { name: /Save Changes/i }).click();
    await expect(page.locator("#prod-short")).toHaveValue(
      "Updated 65W GaN fast charger with official Kiswah warranty.",
    );

    // Duplicate and delete duplicate + original to keep seeded catalog tidy
    await page.getByRole("button", { name: /^Duplicate$/i }).click();
    await page.waitForURL((url) => url.toString() !== createdProductUrl);
    await expect(page.locator("h1")).toContainText(/Copy/i);

    page.on("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: /Archive \/ Delete/i }).click();
    await page.waitForURL(/\/admin\/products$/);

    await page.goto(createdProductUrl);
    await page.getByRole("button", { name: /Archive \/ Delete/i }).click();
    await page.waitForURL(/\/admin\/products$/);

    // 3. Create a Raast order via API so receipt verification & COD slip are deterministic
    const catalogRes = await page.request.get("/api/products?limit=5");
    expect(catalogRes.ok()).toBe(true);
    const catalogJson = (await catalogRes.json()) as {
      items: Array<{ defaultVariantId: string | null; totalStock: number }>;
    };
    const inStockProduct = catalogJson.items.find(
      (p) => p.defaultVariantId && p.totalStock > 0,
    );
    expect(inStockProduct?.defaultVariantId).toBeTruthy();

    const checkoutRes = await page.request.post("/api/checkout", {
      data: {
        idempotencyKey: crypto.randomUUID(),
        fulfillmentType: "STORE_PICKUP",
        customerName: "E2E Admin Verify Buyer",
        customerPhone: "03009876543",
        city: "Karachi",
        paymentMethod: "RAAST",
        transactionId: `RAAST-ADM-${uniqueId}`,
        items: [{ variantId: inStockProduct!.defaultVariantId!, quantity: 1 }],
      },
    });
    expect(checkoutRes.status()).toBe(201);
    const orderPayload = (await checkoutRes.json()) as { orderNumber: string };
    expect(orderPayload.orderNumber).toMatch(/^KSW-\d{4}-\d+$/);

    // 4. Inspect & Verify digital payment receipt in /admin/orders, then open COD/Pickup Slip
    await page.goto(
      `/admin/orders?q=${encodeURIComponent(orderPayload.orderNumber)}`,
    );
    await expect(page.getByText(orderPayload.orderNumber)).toBeVisible();

    const orderRow = page.locator("tbody tr").filter({
      hasText: orderPayload.orderNumber,
    });
    await orderRow.getByRole("button", { name: /Inspect/i }).click();

    await expect(
      page.getByRole("heading", { name: new RegExp(orderPayload.orderNumber) }),
    ).toBeVisible();
    await page
      .locator("#verify-note")
      .fill("Confirmed Raast settlement in Meezan portal");
    await page.getByRole("button", { name: /Verify Payment/i }).click();

    await expect(orderRow).toContainText("VERIFIED");

    await orderRow.getByRole("link", { name: /Slip/i }).click();
    await page.waitForURL(/\/admin\/orders\/.+\/slip/);

    await expect(
      page.getByText(/Official Dispatch & Fulfillment Slip/i),
    ).toBeVisible();
    await expect(
      page.getByText(orderPayload.orderNumber, { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByText(SHOP_ADDRESS).first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Print COD \/ Pickup Slip/i }),
    ).toBeVisible();
  });
});
