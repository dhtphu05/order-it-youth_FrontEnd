import { expect, test } from "@playwright/test"
import { campaign2027Demo, campaign2027DonationsVisible } from "../../components/campaign-2027/demo-config"

test.skip(
  !campaign2027DonationsVisible || campaign2027Demo,
  "Requires the build with the donation statement enabled outside demo mode.",
)

const ledgerEndpoint = "**/api/campaigns/2027/donations/ledger?*"
const cors = { "Access-Control-Allow-Origin": "*" }

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", route => route.fulfill({
    status: 503,
    headers: cors,
    json: {},
  }))
})

test("presents anonymous confirmed donations, totals, and subsequent pages", async ({ page }) => {
  const requestedPages: string[] = []
  await page.route(ledgerEndpoint, async route => {
    const request = route.request()
    const { searchParams } = new URL(request.url())
    expect(request.method()).toBe("GET")
    expect((await request.allHeaders()).authorization).toBeUndefined()
    expect(searchParams.get("limit")).toBe("10")
    const pageNumber = searchParams.get("page") === "2" ? 2 : 1
    requestedPages.push(searchParams.get("page") ?? "")
    await route.fulfill({
      headers: cors,
      json: {
        data: pageNumber === 1
          ? Array.from({ length: 10 }, () => ({
            confirmedDate: "2027-01-15",
            amount: 100_000,
            privateNote: "Thông tin nội bộ giả lập",
          }))
          : [{ confirmedDate: "2027-01-14", amount: 200_000 }],
        meta: { page: pageNumber, limit: 10, total: 11, pages: 2, totalAmount: 1_200_000 },
      },
    })
  })
  await page.goto("/#sao-ke")
  const section = page.getByRole("region", { name: "Sao kê ủng hộ" })
  const table = section.getByRole("table")
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toHaveCount(10)
  await expect(section.getByText("1.200.000", { exact: false })).toBeVisible()
  await expect(section.getByText("Thông tin nội bộ giả lập")).toHaveCount(0)
  await expect(table.locator('time[datetime="2027-01-15"]').first()).toBeVisible()

  await section.getByRole("button", { name: "Trang sau" }).click()
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toHaveCount(1)
  await expect(table.locator('time[datetime="2027-01-14"]')).toBeVisible()
  await expect(section.getByRole("button", { name: "Trang sau" })).toHaveAttribute("aria-disabled", "true")
  await section.getByRole("button", { name: "Trang trước" }).click()
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toHaveCount(10)
  expect(requestedPages).toEqual(["1", "2", "1"])
})

test("distinguishes an unavailable statement from an empty statement and retries", async ({ page }) => {
  let requests = 0
  await page.route(ledgerEndpoint, route => {
    requests += 1
    return requests === 1
      ? route.fulfill({ status: 503, headers: cors, json: {} })
      : route.fulfill({
        headers: cors,
        json: {
          data: [],
          meta: { page: 1, limit: 10, total: 0, pages: 0, totalAmount: 0 },
        },
      })
  })
  await page.goto("/#sao-ke")
  const section = page.getByRole("region", { name: "Sao kê ủng hộ" })
  await expect(section.getByRole("alert")).toContainText("Chưa thể tải sao kê")
  await expect(section.getByRole("table")).toHaveCount(0)
  await section.getByRole("button", { name: "Thử tải lại" }).click()
  await expect(section.getByText("Chưa có khoản ủng hộ qua mã VietQR riêng được xác nhận.")).toBeVisible()
  await expect(section.getByRole("alert")).toHaveCount(0)
})
