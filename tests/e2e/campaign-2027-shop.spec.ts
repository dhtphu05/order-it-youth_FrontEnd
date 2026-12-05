import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const products = [
  { name: "Bánh mì phô mai sâu bò", price: "25.000 ₫" },
  { name: "Bánh su kem truyền thống", price: "25.000 ₫" },
  { name: "Bánh tráng Xì Lay vị cay", price: "15.000 ₫" },
  { name: "Bánh tráng Xì Lay vị phô mai", price: "15.000 ₫" },
  { name: "Dây đeo thẻ", price: "35.000 ₫" },
  { name: "Móc khóa DUT", price: "15.000 ₫" },
  { name: "Móc khóa linh vật Khoa CNTT", price: "15.000 ₫" },
]

const orderForm = "https://docs.google.com/forms/d/e/1FAIpQLSevqByAKMyE3gu17eRp3FloXrmNu9KlEZs4Kxjl2j-Dq3n0sw/viewform"

test("the landing shop displays the seven campaign products and official order form", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/#gian-hang")

  const shop = page.locator("#gian-hang")
  await expect(shop.getByRole("heading", { level: 2, name: "Gian hàng gây quỹ" })).toBeInViewport()
  await expect(page.locator("#gian-hang + #hoat-dong")).toHaveCount(1)
  await expect(shop.getByRole("heading", { level: 3 })).toHaveText(products.map(({ name }) => name))
  await expect(shop.getByRole("heading", { name: /Lịch|Bao lì xì/i })).toHaveCount(0)
  for (const { name, price } of products) {
    const card = shop.getByRole("listitem").filter({
      has: page.getByRole("heading", { level: 3, name, exact: true }),
    })
    await expect(card.getByText(price, { exact: true })).toBeVisible()
  }
  await expect(shop.getByRole("link", { name: "Đặt đơn", exact: true })).toHaveAttribute("href", orderForm)
  await expect(shop.locator('a[href^="/checkout"], a[href^="/order-checkout"]')).toHaveCount(0)

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  }

  const { violations } = await new AxeBuilder({ page }).include("#gian-hang").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
  expect(violations).toEqual([])
})

test("the DUT keychain switches between its front and back photos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/#gian-hang")

  const keychain = page.locator("#gian-hang").getByRole("listitem").filter({
    has: page.getByRole("heading", { level: 3, name: "Móc khóa DUT", exact: true }),
  })
  const front = keychain.getByRole("button", { name: "Mặt trước", exact: true })
  const back = keychain.getByRole("button", { name: "Mặt sau", exact: true })
  const frontImage = keychain.getByRole("img", { name: "Móc khóa DUT — mặt trước", exact: true })
  const backImage = keychain.getByRole("img", { name: "Móc khóa DUT — mặt sau", exact: true })

  await expect(front).toHaveAttribute("aria-pressed", "true")
  await expect(back).toHaveAttribute("aria-pressed", "false")
  await expect(frontImage).toBeVisible()
  await expect(backImage).toBeHidden()
  await back.press("Enter")
  await expect(back).toHaveAttribute("aria-pressed", "true")
  await expect(front).toHaveAttribute("aria-pressed", "false")
  await expect(backImage).toBeVisible()
  await expect(frontImage).toBeHidden()
  await expect.poll(() => backImage.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await front.click()
  await expect(frontImage).toBeVisible()
})

test("a saved shop link redirects to the landing shop section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/2027/gian-hang")

  await expect(page).toHaveURL("/#gian-hang")
  await expect(page.getByRole("heading", { name: "Gian hàng gây quỹ", exact: true })).toBeInViewport()
})
