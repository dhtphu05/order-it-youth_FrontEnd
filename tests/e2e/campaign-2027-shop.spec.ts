import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { campaign2027ShopCatalog } from "../../components/campaign-2027/shop-catalog"

const demo = process.env.CAMPAIGN_2027_DEMO === "1"

test("the 2027 store separates its catalog from last year's photos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/2027/gian-hang")

  await expect(page.getByRole("heading", { level: 1, name: "Gian hàng gây quỹ" })).toBeVisible()
  const catalog = page.getByRole("region", { name: "Sản phẩm 2027" })
  if (demo) {
    await expect(catalog).toContainText("Sản phẩm và mức giá minh họa")
    await expect(catalog.getByRole("heading", { name: "Bánh su kem" })).toBeVisible()
    await expect(catalog.getByRole("button", { name: "Liên hệ Messenger về Bánh su kem" })).toBeVisible()
  } else {
    if (campaign2027ShopCatalog.length === 0) await expect(catalog).toContainText("Danh mục đang được chuẩn bị")
    await expect(page.getByRole("region", { name: "Gian hàng mùa trước" })).toContainText("Ảnh gian hàng 2026")
  }
  await expect(page.getByRole("link", { name: "Ủng hộ qua VietQR", exact: true })).toHaveAttribute("href", "/2027#ung-ho")
  await expect(page.getByRole("main").getByRole("link", { name: "Về chiến dịch", exact: true })).toHaveAttribute("href", "/2027")
  await expect(page.getByRole("main").locator('a[href^="/checkout"], a[href^="/order-checkout"]')).toHaveCount(0)

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  }

  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
  expect(violations).toEqual([])
})

test("a sample Messenger contact opens locally without sending a message", async ({ page }) => {
  test.skip(!demo, "Requires the campaign demo build.")
  await page.goto("/2027/gian-hang")

  const contact = page.getByRole("button", { name: "Liên hệ Messenger về Bánh su kem" })
  await contact.click()
  const dialog = page.getByRole("dialog", { name: "Liên hệ qua Messenger" })
  await expect(dialog).toContainText("Bánh su kem")
  await expect(dialog).toContainText("Tin nhắn chưa được gửi")
  await expect(dialog.getByRole("link", { name: "Xem fanpage ban tổ chức" })).toHaveAttribute("href", /^https:\/\/www\.facebook\.com\//)
  await expect(dialog.locator('a[href*="m.me"], a[href*="messenger.com"]')).toHaveCount(0)
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(contact).toBeFocused()
})
