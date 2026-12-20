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
    expect(searchParams.get("limit")).toBe("20")
    const pageNumber = searchParams.get("page") === "2" ? 2 : 1
    requestedPages.push(searchParams.get("page") ?? "")
    await route.fulfill({
      headers: cors,
      json: {
        data: pageNumber === 1
          ? Array.from({ length: 20 }, (_, index) => ({
            transferDate: "2027-01-14",
            confirmedDate: "2027-01-15",
            confirmedAt: "2027-01-14T18:07:00.000Z",
            amount: 100_000,
            privateNote: "Thông tin nội bộ giả lập",
            fullName: "Nguyễn Văn Phú",
            ...(index === 0 ? { donorDisplayName: "*** Phú" } : {}),
            ...(index === 1 ? { donorDisplayName: "Nguyễn Văn Phú" } : {}),
          }))
          : [{ confirmedDate: "2027-01-14", amount: 200_000 }],
        meta: { page: pageNumber, limit: 20, total: 21, pages: 2, totalAmount: 2_200_000 },
      },
    })
  })
  await page.goto("/#sao-ke")
  const section = page.getByRole("region", { name: "Sao kê ủng hộ" })
  const table = section.getByRole("table")
  await expect(table.getByRole("cell", { name: "*** Phú", exact: true })).toBeVisible()
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toHaveCount(19)
  await expect(table.getByText("Nguyễn Văn Phú", { exact: true })).toHaveCount(0)
  await expect(section.getByText("2.200.000", { exact: false })).toBeVisible()
  await expect(section.getByText("Thông tin nội bộ giả lập")).toHaveCount(0)
  await expect(section.getByText("19:00 hằng ngày", { exact: true })).toBeVisible()
  await expect(table.getByRole("columnheader", { name: "STT" })).toBeVisible()
  await expect(table.getByRole("columnheader", { name: "Ngày chuyển" })).toBeVisible()
  await expect(table.locator('time[datetime="2027-01-14"]').first()).toHaveText("14/01/2027")
  await expect(table.getByText("Xác nhận lúc 01:07 15/01/2027", { exact: true }).first()).toBeVisible()
  await expect(table.getByRole("cell", { name: "1", exact: true })).toBeVisible()
  await expect(table.getByRole("cell", { name: "20", exact: true })).toBeVisible()

  await section.getByRole("button", { name: "Trang sau" }).click()
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toHaveCount(1)
  await expect(table.getByRole("cell", { name: "21", exact: true })).toBeVisible()
  await expect(table.getByText("Chưa ghi ngày", { exact: true })).toBeVisible()
  await expect(table.getByText("Xác nhận 14/01/2027", { exact: true })).toBeVisible()
  await expect(section.getByRole("button", { name: "Trang sau" })).toHaveAttribute("aria-disabled", "true")
  await section.getByRole("button", { name: "Trang trước" }).click()
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toHaveCount(19)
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
          meta: { page: 1, limit: 20, total: 0, pages: 0, totalAmount: 0 },
        },
      })
  })
  await page.goto("/#sao-ke")
  const section = page.getByRole("region", { name: "Sao kê ủng hộ" })
  await expect(section.getByRole("alert")).toContainText("Chưa thể tải sao kê")
  await expect(section.getByRole("table")).toHaveCount(0)
  await expect(section.getByRole("heading", { name: "Cảm ơn quý vị và các bạn đã đồng hành" })).toBeVisible()
  await expect(section.getByText("Liên chi Đoàn Khoa Công nghệ Thông tin", { exact: true })).toBeVisible()
  await section.getByRole("button", { name: "Thử tải lại" }).click()
  await expect(section.getByText("Chưa có khoản ủng hộ qua mã VietQR riêng được xác nhận.")).toBeVisible()
  await expect(section.getByRole("alert")).toHaveCount(0)
})

test("looks up confirmed donations by complete student ID or full name", async ({ page }) => {
  const searchCalls: unknown[] = []
  const row = { confirmedDate: "2027-01-15", amount: 50_000 }
  await page.route(ledgerEndpoint, route => route.fulfill({
    headers: cors,
    json: { data: [row], meta: { page: 1, limit: 20, total: 1, pages: 1, totalAmount: 50_000 } },
  }))
  await page.route("**/api/campaigns/2027/donations/ledger/search", async route => {
    const request = route.request()
    const headers = { ...cors, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" }
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers })
    expect(request.method()).toBe("POST")
    expect(new URL(request.url()).search).toBe("")
    expect((await request.allHeaders()).authorization).toBeUndefined()
    const payload = request.postDataJSON()
    searchCalls.push(payload)
    const found = payload.search === "MSSV2027" || payload.search === "Nguyễn Văn Phú"
    await route.fulfill({
      headers,
      json: {
        data: found ? [{ ...row, donorDisplayName: "*** Phú" }] : [],
        meta: { page: 1, limit: 20, total: found ? 1 : 0, pages: found ? 1 : 0, totalAmount: found ? 50_000 : 0 },
      },
    })
  })

  await page.goto("/#ung-ho")
  await page.locator("#ung-ho").getByRole("link", { name: "Tra cứu khoản ủng hộ" }).click()
  await expect(page).toHaveURL(/#tra-cuu-ung-ho$/)
  const section = page.getByRole("region", { name: "Sao kê ủng hộ" })
  const search = section.getByRole("searchbox", { name: "MSSV hoặc họ và tên" })
  await expect(search).toBeInViewport()
  const table = section.getByRole("table")
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toBeVisible()

  await search.fill("  MSSV2027  ")
  await search.press("Enter")
  await expect(table.getByRole("cell", { name: "*** Phú", exact: true })).toBeVisible()
  await expect(table.getByText("MSSV2027", { exact: true })).toHaveCount(0)
  await search.fill("Nguyễn Văn Phú")
  await section.getByRole("button", { name: "Tìm kiếm", exact: true }).click()
  await expect(table.getByRole("cell", { name: "*** Phú", exact: true })).toBeVisible()
  await expect(table.getByText("Nguyễn Văn Phú", { exact: true })).toHaveCount(0)

  await search.fill("MSSV0000")
  await search.press("Enter")
  await expect(section.getByText("Không tìm thấy khoản ủng hộ đã xác nhận phù hợp.")).toBeVisible()
  await section.getByRole("button", { name: "Xóa tìm kiếm" }).click()
  await expect(search).toHaveValue("")
  await expect(table.getByRole("cell", { name: "Ẩn danh" })).toBeVisible()
  expect(searchCalls).toEqual([
    { search: "MSSV2027", page: 1, limit: 20 },
    { search: "Nguyễn Văn Phú", page: 1, limit: 20 },
    { search: "MSSV0000", page: 1, limit: 20 },
  ])
})
