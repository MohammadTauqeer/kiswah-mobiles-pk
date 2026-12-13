import { expect, test } from "@playwright/test";

const SHOP_ADDRESS =
  "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi";

test.describe("Storefront discovery, mobile PDP, Karachi/pickup checkout & tracking", () => {
  test("mobile 375px storefront discovery, sticky PDP bar, out-of-city block, and Karachi COD checkout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Flash Deals/i }),
    ).toBeVisible();

    const bodyBg = await page.evaluate(() => {
      return window.getComputedStyle(document.body).backgroundColor;
    });
    expect(bodyBg).toBe("rgb(9, 9, 11)");

    const hasHorizontalOverflow = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });
    expect(hasHorizontalOverflow).toBe(false);

    await expect(page.locator("footer")).toContainText(SHOP_ADDRESS);

    await page.goto("/products");
    await expect(page.locator("article").first()).toBeVisible();

    const firstProductLink = page
      .locator('article a[href^="/products/"]')
      .first();
    await firstProductLink.click();
    await page.waitForURL(/\/products\/.+/, { waitUntil: "commit" });

    const stickyMobileBar = page.locator("div.fixed.bottom-0.md\\:hidden");
    await expect(stickyMobileBar).toBeVisible();

    await stickyMobileBar.getByRole("button", { name: /Buy Now/i }).click();
    await page.waitForURL(/\/checkout/, { waitUntil: "commit" });

    await expect(page.locator("#checkout-city")).toBeVisible();
    await page.locator("#checkout-city").fill("Lahore");
    await expect(
      page.getByText(/Karachi-Only Delivery Policy/i),
    ).toBeVisible();

    const placeOrderBtn = page.getByRole("button", { name: /Place Order/i });
    await expect(placeOrderBtn).toBeDisabled();

    await page.locator("#checkout-city").fill("Karachi");
    await expect(page.getByText("Rs. 500").first()).toBeVisible();
    await expect(placeOrderBtn).toBeEnabled();

    await page.locator("#checkout-name").fill("E2E Karachi Buyer");
    await page.locator("#checkout-phone").fill("03001234567");
    await page
      .locator("#checkout-address")
      .fill("House 42, Street 5, Bhittai Colony, Korangi Crossing, Karachi");

    await placeOrderBtn.click();
    await page.waitForURL(/\/order-confirmation\/KSW-\d{4}-\d+/, {
      waitUntil: "commit",
    });

    await expect(page.getByText("Order Confirmed")).toBeVisible();
    await expect(page.locator("h1")).toContainText(/^KSW-\d{4}-\d+/);
    await expect(page.getByText(SHOP_ADDRESS).first()).toBeVisible();
  });

  test("desktop cart drawer, Rs. 0 Store Pickup Raast checkout, order tracking, and Contact/FAQs", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto("/contact");
    await expect(page.locator("main")).toContainText(SHOP_ADDRESS);

    await page.goto("/faqs");
    await expect(
      page.getByRole("heading", { name: /Frequently Asked Questions/i }),
    ).toBeVisible();

    await page.goto("/products");
    const firstProductLink = page
      .locator('article a[href^="/products/"]')
      .nth(1);
    await firstProductLink.click();
    await page.waitForURL(/\/products\/.+/, { waitUntil: "commit" });

    await page
      .getByRole("button", { name: /Add to Cart/i })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: /Your Cart/i }),
    ).toBeVisible();

    await page.getByRole("link", { name: /^Checkout$/i }).click();
    await page.waitForURL(/\/checkout/, { waitUntil: "commit" });

    await page.getByRole("button", { name: /Store Pickup/i }).click();
    await expect(
      page.locator("main").getByText(`Pickup Counter: ${SHOP_ADDRESS}`),
    ).toBeVisible();

    await page.locator("#checkout-name").fill("E2E Pickup Buyer");
    await page.locator("#checkout-phone").fill("03211234567");

    await page.locator('label:has-text("Bank Transfer / Raast")').click();
    await expect(
      page.getByRole("button", { name: /Copy Account Number/i }),
    ).toBeVisible();
    await page.locator("#checkout-txid").fill("RAAST-E2E-778899");

    await page.getByRole("button", { name: /Place Order/i }).click();
    await page.waitForURL(/\/order-confirmation\/KSW-\d{4}-\d+/, {
      waitUntil: "commit",
    });

    const orderNumber = (await page.locator("h1").innerText()).trim();
    expect(orderNumber).toMatch(/^KSW-\d{4}-\d+$/);

    await page.goto("/track-order");
    await page.locator("#track-order-id").fill(orderNumber);
    await page.locator("#track-phone").fill("03211234567");
    await page.getByRole("button", { name: /^Track$/i }).click();

    await expect(page.locator("main").getByText(orderNumber).first()).toBeVisible();
    await expect(page.locator("main").getByText(SHOP_ADDRESS).first()).toBeVisible();
  });
});
