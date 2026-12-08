import { expect, test } from "@playwright/test"
import { campaign2027Demo, campaign2027DonationsVisible } from "../../components/campaign-2027/demo-config"

test.skip(
  !campaign2027Demo || !campaign2027DonationsVisible,
  "Requires the 2027 demo build with cash donations enabled.",
)

test("the demo previews VietQR and statement data without contacting the campaign API", async ({ page }) => {
  const campaignRequests: string[] = []
  await page.route("**/api/campaigns/2027/**", (route) => {
    campaignRequests.push(route.request().url())
    return route.abort()
  })
  await page.goto("/")
  await page.getByRole("link", { name: "Ủng hộ chiến dịch", exact: true }).click()
  await expect(page).toHaveURL(/#ung-ho$/)

  const donation = page.locator("#ung-ho")
  await expect(donation.getByText("VietQR minh họa", { exact: true })).toBeVisible()
  await expect(donation.getByAltText("Mã QR mẫu chứa thông báo minh họa")).toBeVisible()
  await donation.getByRole("button", { name: /200.000/ }).click()
  await expect(donation.getByLabel("Số tiền mẫu (VNĐ)")).toHaveValue("200000")
  await donation.getByRole("button", { name: "Mô phỏng đã chuyển khoản" }).click()
  await expect(donation.getByText("Đã xác nhận mô phỏng", { exact: true })).toBeVisible()

  await donation.getByRole("link", { name: /sao kê/i }).click()
  await expect(page).toHaveURL(/#sao-ke$/)
  const ledger = page.locator("#sao-ke")
  await expect(ledger.getByRole("heading", { name: "Sao kê mẫu" })).toBeVisible()
  await expect(ledger.getByText("Dữ liệu minh họa", { exact: true })).toBeVisible()
  await expect(ledger.getByText("Trang 1/2", { exact: true })).toBeVisible()
  await ledger.getByRole("button", { name: "Trang sau" }).click()
  await expect(ledger.getByText("Trang 2/2", { exact: true })).toBeVisible()

  const demoImages = donation.locator("img")
  await expect(demoImages).toHaveCount(1)
  await expect(demoImages).toHaveAttribute("src", "/media/campaign-2027/demo/vietqr-mau.png")
  expect(campaignRequests).toEqual([])
})

test("the statement uses the full content width and keeps all three columns readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/#sao-ke")
  const ledger = page.getByRole("region", { name: "Sao kê mẫu" })
  const table = ledger.getByRole("table")
  await expect(table.getByRole("columnheader")).toHaveCount(3)
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const [shellBox, tableBox] = await Promise.all([
      ledger.locator(".xtn27-shell").boundingBox(),
      table.boundingBox(),
    ])
    expect(tableBox?.width ?? 0).toBeGreaterThanOrEqual((shellBox?.width ?? width) - 4)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  }
})
