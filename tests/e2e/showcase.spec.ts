import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import type { DonationRecord, DonationSearchResponse } from "../../types/donation"

const donations: DonationRecord[] = Array.from({ length: 21 }, (_, index) => ({
  id: `donor-${index + 1}`,
  donation_code: `XTN26-${index + 1}`,
  student_name: `Nguyễn Tình Nguyện ${index + 1}`,
  student_class: "24T1",
  mssv: `102240${String(index + 1).padStart(3, "0")}`,
  amount: 50_000,
  pvcd_points: 5,
  payment_status: "CONFIRMED",
  confirmed_at: "2026-01-31T08:00:00.000Z",
}))

async function mockCampaignAPI(page: Page) {
  // Never send test traffic to the campaign backend, including order submissions.
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === "/api/donations" && route.request().method() === "GET") {
      const pageNumber = Number(url.searchParams.get("page") || 1)
      const limit = Number(url.searchParams.get("limit") || 20)
      const query = url.searchParams.get("mssv")
      const matches = query ? donations.filter((donor) => donor.mssv === query) : donations
      const result: DonationSearchResponse = {
        data: matches.slice((pageNumber - 1) * limit, pageNumber * limit),
        meta: { page: pageNumber, limit, total: matches.length, pages: Math.ceil(matches.length / limit) },
      }
      await route.fulfill({ json: result })
      return
    }
    if (/\/api\/donations\/donor-\d+\/certificate$/.test(url.pathname)) {
      await route.fulfill({ contentType: "application/pdf", headers: { "Content-Disposition": 'attachment; filename="certificate.pdf"' }, body: "%PDF-1.4\nTest certificate" })
      return
    }
    await route.fulfill({ status: 503, json: { message: "No external API requests in browser tests" } })
  })
}

test.beforeEach(async ({ page }) => {
  await mockCampaignAPI(page)
})

test("the original campaign is available at its 2026 URL with the donation ledger", async ({ page }) => {
  await page.goto("/2026#donation-ledger")
  await expect(page).toHaveTitle("Xuân Tình Nguyện 2026")
  await expect(page.getByAltText("Hero Background")).toHaveAttribute("src", /bg3\.png/)
  await expect(page.locator("#activities")).toBeAttached()
  await expect(page.locator("#gallery")).toBeAttached()
  await expect(page.locator("#donation-ledger h2")).toContainText("Danh sách Tình Nguyện Viên Online")
  await page.getByLabel("Tra cứu MSSV").fill("102240021")
  await page.getByRole("button", { name: "Tìm", exact: true }).click()
  await expect(page.getByRole("link", { name: "Tải chứng nhận của Nguyễn Tình Nguyện 21", exact: true }))
    .toHaveAttribute("href", /\/api\/donations\/donor-21\/certificate$/)

  const tabs = page.getByRole("navigation", { name: "Phiên bản chiến dịch" })
  await expect(tabs.getByRole("link", { name: "Chiến dịch 2026" })).toHaveAttribute("aria-current", "page")
  await tabs.getByRole("link", { name: "Bản tổng kết" }).click()
  await expect(page).toHaveURL(/\/showcase-2026$/)
  await expect(tabs.getByRole("link", { name: "Bản tổng kết" })).toHaveAttribute("aria-current", "page")
  await expect(page.locator(".scene-campaign-art")).toBeVisible()
  await tabs.getByRole("link", { name: "Chiến dịch 2026" }).click()
  await expect(page).toHaveURL("/2026")
  await expect(page.getByAltText("Hero Background")).toBeVisible()
})

test("certificate lookup trims MSSV, resets pagination, supports empty results and download", async ({ page, browserName }) => {
  await page.goto("/showcase-2026#donation-ledger")
  const ledger = page.locator("#donation-ledger")
  await expect(ledger.getByText("Trang 1 / 2")).toBeVisible()
  await ledger.getByRole("button", { name: "Sau", exact: true }).click()
  await expect(ledger.getByText("Trang 2 / 2")).toBeVisible()
  await expect(ledger.getByRole("cell", { name: "Nguyễn Tình Nguyện 21", exact: true })).toBeVisible()
  await ledger.getByLabel("Mã số sinh viên", { exact: true }).fill("  102240001  ")
  const search = page.waitForRequest((request) => new URL(request.url()).searchParams.get("mssv") === "102240001")
  await ledger.getByRole("button", { name: "Tìm", exact: true }).click()
  expect(new URL((await search).url()).searchParams.get("page")).toBe("1")
  await expect(ledger.getByText("Trang 1 / 1")).toBeVisible()
  await expect(ledger.getByRole("cell", { name: "Nguyễn Tình Nguyện 1", exact: true })).toBeVisible()
  await expect(ledger.getByRole("button", { name: "Trước", exact: true })).toBeDisabled()
  const certificate = ledger.getByRole("link", { name: "Tải chứng nhận của Nguyễn Tình Nguyện 1", exact: true })
  await expect(certificate).toHaveAttribute("href", /\/api\/donations\/donor-1\/certificate$/)
  const certificateRequest = page.waitForRequest(/\/api\/donations\/donor-1\/certificate$/)
  // WebKit's intercepted cross-origin PDF does not emit a download event.
  const download = browserName === "webkit" ? null : page.waitForEvent("download")
  await certificate.click()
  expect((await certificateRequest).method()).toBe("GET")
  if (download) expect((await download).url()).toMatch(/\/donor-1\/certificate$/)
  await ledger.getByLabel("Mã số sinh viên", { exact: true }).fill("NO-MATCH")
  await ledger.getByRole("button", { name: "Tìm", exact: true }).click()
  await expect(ledger.getByText(/Không tìm thấy dữ liệu phù hợp/)).toBeVisible()
  await ledger.getByLabel("Mã số sinh viên", { exact: true }).fill("   ")
  await ledger.getByRole("button", { name: "Tìm", exact: true }).click()
  await expect(ledger.getByText("Trang 1 / 2")).toBeVisible()
})

test("ledger shows a recoverable backend error", async ({ page }) => {
  await page.route("**/api/donations?*", (route) => route.fulfill({ status: 503, json: {} }))
  await page.goto("/showcase-2026#donation-ledger")
  await expect(page.locator("#donation-ledger").getByRole("alert")).toContainText("Chưa thể tải danh sách")
  await page.unroute("**/api/donations?*")
  await page.getByRole("button", { name: "Thử lại", exact: true }).click()
  await expect(page.getByRole("cell", { name: "Nguyễn Tình Nguyện 1", exact: true })).toBeVisible()
})

test("gallery filters, zoom, thumbnails, keyboard navigation and focus restoration work", async ({ page, isMobile }) => {
  await page.goto("/showcase-2026#gallery")
  const gallery = page.locator("#gallery")
  await expect(gallery.getByRole("button", { name: /^Xem ảnh:/ })).toHaveCount(36)
  for (const [label, count] of [["Công trình", 9], ["Sẻ chia", 10], ["Kết nối", 17]] as const) {
    await gallery.getByRole("button", { name: label, exact: true }).click()
    await expect(gallery.getByRole("button", { name: label, exact: true })).toHaveAttribute("aria-pressed", "true")
    await expect(gallery.getByRole("button", { name: /^Xem ảnh:/ })).toHaveCount(count)
  }
  const trigger = gallery.getByRole("button", { name: /^Xem ảnh:/ }).first()
  await trigger.scrollIntoViewIfNeeded()
  const scrollY = await page.evaluate(() => window.scrollY)
  if (isMobile) await trigger.tap()
  else await trigger.click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog.locator(".yarl__thumbnails_track")).toBeVisible()
  await dialog.getByRole("button", { name: "Phóng to", exact: true }).click()
  await expect(dialog.getByRole("button", { name: "Thu nhỏ", exact: true })).toBeEnabled()
  await dialog.getByRole("button", { name: "Thu nhỏ", exact: true }).click()
  await dialog.getByRole("button", { name: "Ảnh kế tiếp", exact: true }).click()
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollY)).toBeLessThan(5)
})

test("gallery preserves captions and accessible image fallback when an image fails", async ({ page }) => {
  await page.route("**/_next/image?*", (route) => route.fulfill({ status: 404, body: "Image unavailable" }))
  await page.goto("/showcase-2026#gallery")
  const firstPhoto = page.locator("#gallery").getByRole("button", { name: /^Xem ảnh:/ }).first()
  await firstPhoto.scrollIntoViewIfNeeded()
  await expect(firstPhoto.getByText("Ảnh tạm thời chưa hiển thị")).toBeVisible()
  await expect(firstPhoto.getByRole("img")).toHaveAttribute("aria-label", "Hậu cần chuẩn bị bữa ăn cho chiến dịch")
  await expect(firstPhoto).toHaveAccessibleName("Xem ảnh: Hậu cần chuẩn bị bữa ăn cho chiến dịch")
})

test("navigation anchors reach the story, gallery and certificates", async ({ page, isMobile }) => {
  await page.goto("/showcase-2026")
  for (const [label, target] of [["Hành trình", "journey"], ["Khoảnh khắc", "gallery"]]) {
    if (isMobile) {
      await page.getByRole("button", { name: "Mở menu" }).click()
      await page.getByRole("navigation", { name: "Điều hướng điện thoại" }).getByRole("link", { name: new RegExp(label) }).click()
    } else {
      await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name: label, exact: true }).click()
    }
    await expect(page).toHaveURL(new RegExp(`#${target}$`))
    await expect(page.locator(`#${target} h2`)).toBeInViewport()
  }
  await page.getByRole("link", { name: "Tra cứu chứng nhận", exact: true }).click()
  await expect(page).toHaveURL(/#donation-ledger$/)
  await expect(page.locator("#ledger-title")).toBeInViewport()
})

test("only desktop motion pins scenes and resize/reduced motion cleans them up", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/showcase-2026")
  await expect(page.locator(".pin-spacer")).toHaveCount(2)
  await page.evaluate(() => window.scrollTo(0, 500))
  await expect.poll(() => page.locator(".scene-hero-title").evaluate((node) => Number(getComputedStyle(node).opacity))).toBeLessThan(1)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(() => page.locator(".scene-hero-title").evaluate((node) => Number(getComputedStyle(node).opacity))).toBeGreaterThan(0.99)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator(".pin-spacer")).toHaveCount(0)
  await expect(page.locator("#community-title")).toBeVisible()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator(".pin-spacer")).toHaveCount(2)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(page.locator(".pin-spacer")).toHaveCount(0)
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
})

test("all target viewport widths contain their content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/showcase-2026")
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), { message: `overflow at ${width}px` }).toBeLessThanOrEqual(1)
    await expect(page.locator(".scene-campaign-art")).toBeVisible()
    await expect(page.locator(".scene-campaign-art")).toHaveAttribute("src", /campaign-title/)
    await expect(page.locator(".scene-hero-landscape")).toBeVisible()
    await expect(page.locator("#gallery")).toBeVisible()
  }
})

test("showcase has no WCAG AA accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/showcase-2026")
  await expect(page.getByRole("cell", { name: "Nguyễn Tình Nguyện 1", exact: true })).toBeAttached()
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
  expect(results.violations).toEqual([])
})

test("checkout preserves cart, referral, quantity and cash-order submission", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("cart", JSON.stringify([{ id: "test-product", name: "Móc khóa tình nguyện", price: 25_000, quantity: 2, variantId: "variant-test", priceVersion: 1 }]))
  })
  await page.route("**/api/orders/checkout", async (route) => {
    const payload = route.request().postDataJSON()
    expect(payload).toMatchObject({ full_name: "Nguyễn Tình Nguyện", phone: "0912345678", payment_method: "CASH", team_ref_code: "XTN26-TEAM", fulfillment_type: "PICKUP_SCHOOL", items: [{ variant_id: "variant-test", quantity: 3, client_price_vnd: 25_000, price_version: 1 }] })
    expect(payload.idem_key).toBeTruthy()
    await route.fulfill({ status: 201, json: { code: "XTN26-TEST", full_name: payload.full_name, phone: payload.phone, fulfillment_type: payload.fulfillment_type, payment_method: "CASH", payment_status: "UNPAID", order_status: "CREATED", delivery_attempts: 0, grand_total_vnd: 75_000, items: [{ title: "Móc khóa tình nguyện", unit_price_vnd: 25_000, quantity: 3, line_total_vnd: 75_000 }] } })
  })
  await page.goto("/?ref=XTN26-TEAM")
  await expect.poll(() => page.evaluate(() => localStorage.getItem("oiy_referral_team_code"))).toBe("XTN26-TEAM")
  await page.goto("/checkout")
  await expect(page.getByRole("link", { name: "Tra cứu chứng nhận", exact: true }))
    .toHaveAttribute("href", "/2026#donation-ledger")
  await expect(page.getByText("Móc khóa tình nguyện", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "+", exact: true }).click()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("cart") || "[]")[0]?.quantity)).toBe(3)
  await page.getByPlaceholder("Nhập họ tên của bạn").fill("Nguyễn Tình Nguyện")
  await page.getByPlaceholder("0912345678").fill("0912345678")
  await page.getByPlaceholder("your@email.com").fill("volunteer@example.com")
  await page.getByRole("radio", { name: "Lấy tại khoa" }).check()
  await page.getByRole("button", { name: "Tiếp tục – Chọn thanh toán" }).click()
  await page.getByRole("button", { name: "Tiền mặt khi nhận" }).click()
  await expect(page.getByRole("heading", { name: "Cảm ơn bạn rất nhiều!" })).toBeVisible()
  await expect(page.getByText("Mã đơn: XTN26-TEST")).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("cart") || "[]"))).toEqual([])
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("orders") || "[]")[0]?.backendCode)).toBe("XTN26-TEST")
})

test.describe("server-rendered reading experience", () => {
  test.use({ javaScriptEnabled: false })
  test("story, captions and gallery remain readable before hydration", async ({ page }) => {
    await page.goto("/showcase-2026")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.locator("#community-title")).toBeVisible()
    await expect(page.locator("#sharing-title")).toBeVisible()
    await expect(page.locator("#connection-title")).toBeVisible()
    await expect(page.locator("#gallery img")).toHaveCount(36)
    await expect(page.locator(".pin-spacer")).toHaveCount(0)
  })
})
