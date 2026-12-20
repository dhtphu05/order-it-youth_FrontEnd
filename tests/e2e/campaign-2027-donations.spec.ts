import { readFile } from "node:fs/promises"
import { expect, test, type Download, type Route } from "@playwright/test"
import { campaign2027Demo, campaign2027DonationsVisible } from "../../components/campaign-2027/demo-config"

test.skip(
  !campaign2027DonationsVisible || campaign2027Demo,
  "Requires the build with cash donations enabled outside demo mode.",
)

const endpoint = "/api/campaigns/2027/donations"
const studentEmail = "sinh-vien@example.test"
const studentTransferContent = "TEST2027_27T1_SinhVienMau_UngHoXTN2027"
const fixtureQrPng = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9s8AAAAASUVORK5CYII="
const receipt = {
  id: "de305d54-75b4-431b-adb2-eb6b9e546014",
  statusToken: "r".repeat(43),
  transferCode: "XTN27TEST",
  amount: 50_000,
  status: "PENDING",
  qrUrl: "https://img.vietqr.io/image/synthetic-test.png",
  recipient: { bankName: "Ngân hàng giả lập", accountName: "BTC GIẢ LẬP", accountNumber: "00123456789" },
}

async function readQrDownload(download: Download) {
  expect(download.suggestedFilename()).toBe("vietqr-ung-ho-2027.png")
  expect(await download.failure()).toBeNull()
  const file = await download.path()
  if (!file) throw new Error("The downloaded QR file is missing")
  const png = await readFile(file)
  expect(png.subarray(0, 8)).toEqual(Buffer.from(fixtureQrPng, "base64").subarray(0, 8))
  return png
}

async function mockedApi(route: Route) {
  const { pathname } = new URL(route.request().url())
  if (route.request().method() === "OPTIONS") {
    return route.fulfill({
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
        "Access-Control-Allow-Headers": "Authorization,Content-Type,Idempotency-Key",
      },
    })
  }
  if (pathname === `${endpoint}/config`) {
    return route.fulfill({ json: { enabled: true, minAmount: 5_000, studentEmailSupported: true } })
  }
  return route.fulfill({ status: 503, json: { message: "No live API requests in tests" } })
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", mockedApi)
  await page.route("https://img.vietqr.io/**", async route => {
    await route.fulfill({
      contentType: "image/png",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: Buffer.from(fixtureQrPng, "base64"),
    })
  })
})

test("the appeal opens with a public transfer QR and keeps student registration optional", async ({ page }) => {
  const attemptedCreates: string[] = []
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.documentElement.dataset.copiedText = value } },
    })
  })
  page.on("request", request => {
    if (new URL(request.url()).pathname === endpoint && request.method() === "POST") {
      attemptedCreates.push(request.method())
    }
  })
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await expect(section.getByText("Thư ngỏ từ Liên chi Đoàn", { exact: true })).toBeVisible()
  await expect(section.getByRole("heading", { name: "Gửi chút nắng về Nam Trà My", exact: true })).toBeVisible()
  await expect(section.getByRole("img", { name: "Logo Dệt Nắng Miền Quế", exact: true })).toBeVisible()
  await expect(section.getByText(/quý thầy cô, quý nhà hảo tâm, các anh chị cựu sinh viên và các bạn sinh viên/i)).toBeVisible()
  await expect(section.locator(".xtn27-letter-signoff strong")).toHaveText("Liên chi Đoàn Khoa Công nghệ Thông tin")
  await section.getByRole("link", { name: "Ủng hộ chuyến đi", exact: true }).click()
  await expect(page).toHaveURL(/#chuyen-khoan-2027$/)
  const qr = section.getByRole("img", { name: "Mã VietQR ủng hộ trực tiếp", exact: true })
  await expect(qr).toBeInViewport()
  await expect.poll(() => qr.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([1179, 2263])
  await expect(page.getByRole("link", { name: "Ủng hộ chiến dịch", exact: true })).toBeHidden()
  const qrSource = new URL(await qr.getAttribute("src") || "", page.url())
  expect(qrSource.searchParams.get("url") ?? qrSource.pathname).toBe("/media/campaign-2027/donation/vietqr-ung-ho.png")
  await expect(section.getByRole("link", { name: "Tải mã QR" })).toHaveAttribute("href", qrSource.pathname)
  const direct = section.getByRole("region", { name: "Ủng hộ qua VietQR", exact: true })
  await expect(direct.getByText(/Techcombank/i)).toBeVisible()
  await expect(direct.getByText("Nội dung chuyển khoản", { exact: true })).toHaveCount(0)
  await direct.getByRole("button", { name: "Sao chép số tài khoản", exact: true }).click()
  await expect(page.locator("html")).toHaveAttribute("data-copied-text", "19076692289010")
  await expect(section.getByRole("form", { name: "Tạo khoản ủng hộ 2027" })).toBeHidden()
  await expect(section.getByLabel("Số tiền ủng hộ")).toBeHidden()
  await expect(section.getByRole("button", { name: "Tạo mã VietQR", exact: true })).toBeHidden()
  const studentSummary = section.locator("summary").filter({ hasText: /^Tình nguyện viên online$/ })
  await expect(studentSummary).toBeVisible()
  await expect(studentSummary.locator("..")).not.toHaveAttribute("open")
  expect(attemptedCreates).toEqual([])

  await section.getByRole("link", { name: "Tạo mã riêng cho sinh viên", exact: true }).press("Enter")
  await expect(page).toHaveURL(/#tinh-nguyen-vien-online$/)
  await expect(studentSummary).toBeFocused()
  await expect(section.getByRole("heading", { name: "Ghi nhận cho sinh viên", exact: true })).toBeVisible()
  await expect(section.getByText("giấy chứng nhận Tình nguyện viên online", { exact: true })).toBeVisible()
  const steps = studentSummary.locator("..").getByRole("list").getByRole("listitem")
  await expect(steps).toHaveCount(3)
  await expect(steps.nth(1)).toContainText("quét mã vừa tạo")
  await expect(steps.nth(2)).toContainText("MSSV hoặc họ và tên")
  await expect(section.getByText("19:00 hằng ngày", { exact: true })).toBeVisible()
  await expect(section.getByRole("radio", { name: "Sinh viên", exact: true })).toBeChecked()
  await expect(section.getByLabel("Mã số sinh viên")).toBeVisible()
  await expect(section.getByLabel("Lớp", { exact: true })).toBeVisible()
  await expect(section.getByLabel("Email nhận giấy chứng nhận")).toBeVisible()
  await expect(section.getByText("Mốc quy đổi điểm PVCĐ", { exact: true })).toBeVisible()
  const presets = section.getByRole("group", { name: "Mức ủng hộ gợi ý" }).getByRole("button")
  await expect(presets).toHaveText(["30.000 ₫", "50.000 ₫", "100.000 ₫", "150.000 ₫", "200.000 ₫"])
  await presets.last().click()
  await expect(presets.last()).toHaveAttribute("aria-pressed", "true")
  const amount = section.getByLabel("Số tiền ủng hộ")
  await expect(amount).toHaveValue("200.000")
  await amount.fill("75000")
  await amount.press("Tab")
  await expect(amount).toHaveValue("75.000")
  await expect(presets.last()).toHaveAttribute("aria-pressed", "false")
  await expect(qr).toBeVisible()
  await studentSummary.click()
  await expect(section.getByLabel("Số tiền ủng hộ")).toBeHidden()
  await expect(qr).toBeVisible()
  expect(attemptedCreates).toEqual([])

  await section.getByRole("link", { name: "Xem sao kê 2027" }).click()
  await expect(page).toHaveURL(/#sao-ke$/)
  await expect(page.getByRole("region", { name: "Sao kê ủng hộ" }).getByRole("heading", { level: 2 })).toBeInViewport()
})

test("student donation retries with the same key and links to the public statement search", async ({ page }) => {
  const attempts: string[] = []
  const statusLookups: string[] = []
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.documentElement.dataset.copiedText = value } },
    })
  })
  await page.route(`**${endpoint}`, async route => {
    const request = route.request()
    expect(request.method()).toBe("POST")
    expect(request.postDataJSON()).toEqual({
      donorType: "student",
      amount: 50_000,
      fullName: "Sinh Viên Mẫu",
      studentId: "TEST2027",
      studentClass: "27T1",
      studentEmail,
    })
    attempts.push((await request.allHeaders())["idempotency-key"])
    if (attempts.length === 1) {
      await route.fulfill({ status: 503, json: {} })
    } else {
      await route.fulfill({ status: 201, json: { ...receipt, transferContent: studentTransferContent, qrUrl: `data:image/png;base64,${fixtureQrPng}` } })
    }
  })
  await page.route(`**${endpoint}/${receipt.id}`, route => {
    statusLookups.push(route.request().url())
    return route.fallback()
  })
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByText("Tình nguyện viên online", { exact: true }).click()
  await section.getByLabel("Số tiền ủng hộ").fill("50.000")
  await section.getByLabel("Họ và tên", { exact: true }).fill("Sinh Viên Mẫu")
  await section.getByLabel("Mã số sinh viên").fill("TEST2027")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
  await section.getByLabel("Email nhận giấy chứng nhận").fill(studentEmail)
  const create = section.getByRole("button", { name: "Tạo mã VietQR" })
  await create.click()
  await expect(section.getByRole("alert")).toContainText("Chưa thể tạo mã VietQR")
  await create.click()
  await expect(section.getByText("Chờ ban tổ chức xác nhận", { exact: true })).toBeVisible()
  const receiptCard = section.locator(".xtn27-donation-receipt")
  const qrLabel = "Mã VietQR ủng hộ Dệt Nắng Miền Quế"
  const qrSource = `data:image/png;base64,${fixtureQrPng}`
  await expect(receiptCard.getByRole("img", { name: qrLabel })).toHaveAttribute("src", qrSource)
  await expect(receiptCard.locator('img[src$="/campaign-mark.webp"]')).toBeVisible()
  const expandQr = receiptCard.getByRole("button", { name: "Xem QR lớn" })
  await expandQr.click()
  const qrDialog = page.getByRole("dialog", { name: "Mã VietQR ủng hộ" })
  await expect(qrDialog.getByRole("img", { name: qrLabel })).toHaveAttribute("src", qrSource)
  await page.keyboard.press("Escape")
  await expect(qrDialog).toBeHidden()
  await expect(expandQr).toBeFocused()
  await expect(section.getByText(receipt.recipient.accountName, { exact: true })).toBeVisible()
  await expect(section.getByText(studentTransferContent, { exact: true })).toBeVisible()
  await expect(section.getByText(studentEmail, { exact: true })).toHaveCount(0)
  await section.locator(".xtn27-donation-receipt").getByRole("button", { name: "Sao chép nội dung" }).click()
  await expect(page.locator("html")).toHaveAttribute("data-copied-text", studentTransferContent)
  expect(attempts).toHaveLength(2)
  expect(attempts[0]).toMatch(/^[\da-f-]{36}$/i)
  expect(attempts[1]).toBe(attempts[0])
  await expect(section.getByRole("button", { name: "Kiểm tra trạng thái", exact: true })).toHaveCount(0)
  const download = page.waitForEvent("download")
  await section.getByRole("button", { name: "Tải ảnh QR", exact: true }).click()
  expect(await readQrDownload(await download)).toEqual(Buffer.from(fixtureQrPng, "base64"))
  expect(statusLookups).toEqual([])

  await expect(section.getByText("Lưu mã tra cứu riêng", { exact: true })).toHaveCount(0)
  expect(page.url()).not.toContain(receipt.statusToken)

  await section.getByRole("link", { name: "Tra cứu khoản ủng hộ" }).click()
  await expect(page).toHaveURL(/#tra-cuu-ung-ho$/)
  const ledger = page.getByRole("region", { name: "Sao kê ủng hộ" })
  await expect(ledger.getByRole("searchbox", { name: "MSSV hoặc họ và tên" })).toBeInViewport()
  await expect(page.getByLabel("Nhập mã tra cứu riêng")).toHaveCount(0)
  await expect(page.getByText("Tra cứu bằng mã riêng", { exact: true })).toHaveCount(0)
  expect(statusLookups).toEqual([])
})

for (const format of ["PNG", "SVG"] as const) {
  test(`a personal QR from the provider downloads as PNG when served as ${format}`, async ({ page }) => {
    await page.route(`**${endpoint}`, async route => {
      expect(route.request().method()).toBe("POST")
      expect(route.request().postDataJSON()).toEqual({ donorType: "guest", amount: 50_000 })
      await route.fulfill({ status: 201, json: receipt })
    })
    if (format === "SVG") {
      const svgUrl = receipt.qrUrl.replace(/\.png$/, ".svg")
      await page.route(receipt.qrUrl, route => route.request().resourceType() === "fetch"
        ? route.abort()
        : route.fallback())
      await page.route(svgUrl, route => route.fulfill({
        contentType: "image/svg+xml",
        headers: { "Access-Control-Allow-Origin": "*" },
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#fff"/></svg>',
      }))
    }

    await page.goto("/#ung-ho")
    const section = page.locator("#ung-ho")
    await section.getByText("Tình nguyện viên online", { exact: true }).click()
    await section.getByRole("radio", { name: "Khách ủng hộ" }).check()
    await section.getByLabel("Số tiền ủng hộ").fill("50000")
    await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
    await expect(section.getByRole("img", { name: "Mã VietQR ủng hộ Dệt Nắng Miền Quế", exact: true })).toBeVisible()
    await expect(section.getByRole("button", { name: "Kiểm tra trạng thái", exact: true })).toHaveCount(0)
    const download = page.waitForEvent("download")
    await section.getByRole("button", { name: "Tải ảnh QR", exact: true }).click()
    const png = await readQrDownload(await download)
    if (format === "PNG") expect(png).toEqual(Buffer.from(fixtureQrPng, "base64"))
    else expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([32, 32])
  })
}

test("uses a fresh key only after the previous receipt was removed", async ({ page }) => {
  const attempts: string[] = []
  await page.route(`**${endpoint}`, async route => {
    const request = route.request()
    expect(request.method()).toBe("POST")
    expect(request.postDataJSON()).toEqual({ donorType: "guest", amount: 50_000 })
    attempts.push((await request.allHeaders())["idempotency-key"])
    if (attempts.length === 1) {
      await route.fulfill({ status: 409, json: {} })
    } else if (attempts.length === 2) {
      await route.fulfill({ status: 409, json: { code: "CAMPAIGN_2027_DONATION_REMOVED" } })
    } else {
      await route.fulfill({ status: 201, json: receipt })
    }
  })

  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByText("Tình nguyện viên online", { exact: true }).click()
  await section.getByRole("radio", { name: "Khách ủng hộ" }).check()
  await section.getByLabel("Số tiền ủng hộ").fill("50000")
  const create = section.getByRole("button", { name: "Tạo mã VietQR" })
  await create.click()
  await expect(section.getByRole("alert")).toContainText("Thông tin không khớp với yêu cầu trước đó")
  await create.click()
  await expect(section.getByRole("alert")).toContainText("Khoản ủng hộ trước đó đã được xóa")
  await create.click()
  await expect(section.getByText("Chờ ban tổ chức xác nhận", { exact: true })).toBeVisible()
  expect(attempts).toHaveLength(3)
  expect(attempts[1]).toBe(attempts[0])
  expect(attempts[2]).not.toBe(attempts[1])
})

test("shows the voluntary contribution tiers only to students", async ({ page }) => {
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByText("Tình nguyện viên online", { exact: true }).click()
  const guidance = section.getByText("Mốc quy đổi điểm PVCĐ", { exact: true })
  await guidance.click()
  const table = section.getByRole("table", { name: "Mốc quy đổi điểm PVCĐ" })
  await expect(table.getByRole("row")).toHaveText([
    "Mức đóng góp (VNĐ)Điểm PVCĐ",
    "Từ 20.000 đến dưới 40.0003 điểm",
    "Từ 40.000 đến dưới 60.0005 điểm",
    "Từ 60.000 đến dưới 100.0007 điểm",
    "Từ 100.000 đến dưới 120.0008 điểm",
    "Từ 120.00010 điểm",
  ])
  await expect(section.getByText(/đóng góp là tự nguyện/i)).toBeVisible()
  await expect(section.getByText(/Đoàn trường.*công nhận/i)).toBeVisible()
  await section.getByRole("radio", { name: "Khách ủng hộ" }).check()
  await expect(guidance).toHaveCount(0)
})

test("validates a student donation without sending an invalid request", async ({ page }) => {
  const attemptedCreates: string[] = []
  await page.route(`**${endpoint}`, async route => {
    attemptedCreates.push(route.request().method())
    await route.fulfill({ status: 400, json: {} })
  })
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByText("Tình nguyện viên online", { exact: true }).click()
  const amount = section.getByLabel("Số tiền ủng hộ")
  await amount.fill("4999")
  await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
  await expect(amount).toBeFocused()
  await expect(amount).toHaveAttribute("aria-invalid", "true")
  await expect(section.getByText("Nhập MSSV hợp lệ, từ 3 đến 20 ký tự.")).toBeVisible()

  await amount.fill("50000")
  await section.getByLabel("Họ và tên", { exact: true }).fill("Sinh Viên Mẫu")
  await section.getByLabel("Mã số sinh viên").fill("TEST2027")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
  const email = section.getByLabel("Email nhận giấy chứng nhận")
  await email.fill("sinh-vien")
  await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
  await expect(email).toBeFocused()
  await expect(email).toHaveAttribute("aria-invalid", "true")
  await expect(section.getByText("Nhập địa chỉ email hợp lệ để nhận giấy chứng nhận.")).toBeVisible()
  expect(attemptedCreates).toEqual([])
})

test("keeps student registration usable with the earlier campaign API", async ({ page }) => {
  await page.route(`**${endpoint}/config`, route => route.fulfill({ json: { enabled: true, minAmount: 5_000 } }))
  await page.route(`**${endpoint}`, route => {
    expect(route.request().postDataJSON()).toEqual({
      donorType: "student",
      amount: 50_000,
      fullName: "Sinh Viên Mẫu",
      studentId: "TEST2027",
      studentClass: "27T1",
    })
    return route.fulfill({ status: 201, json: receipt })
  })
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByText("Tình nguyện viên online", { exact: true }).click()
  await expect(section.getByLabel("Email nhận giấy chứng nhận")).toHaveCount(0)
  await section.getByLabel("Số tiền ủng hộ").fill("50000")
  await section.getByLabel("Họ và tên", { exact: true }).fill("Sinh Viên Mẫu")
  await section.getByLabel("Mã số sinh viên").fill("TEST2027")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
  await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
  await expect(section.getByRole("img", { name: "Mã VietQR ủng hộ Dệt Nắng Miền Quế", exact: true })).toBeVisible()
})

test("guides students to fix details that cannot form a valid bank memo", async ({ page }) => {
  await page.route(`**${endpoint}`, route => route.fulfill({
    status: 400,
    json: { code: "CAMPAIGN_2027_TRANSFER_CONTENT_INVALID", message: "Internal validation detail" },
  }))
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByText("Tình nguyện viên online", { exact: true }).click()
  const name = section.getByLabel("Họ và tên", { exact: true })
  await section.getByLabel("Số tiền ủng hộ").fill("50000")
  await name.fill("--")
  await section.getByLabel("Mã số sinh viên").fill("TEST2027")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
  await section.getByLabel("Email nhận giấy chứng nhận").fill(studentEmail)
  await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
  await expect(section.getByRole("alert")).toContainText("Hãy nhập họ tên và lớp có chữ hoặc số")
  await expect(section.getByRole("alert")).toContainText("dài hơn 95 ký tự")
  await expect(section.getByRole("alert")).not.toContainText("Internal validation detail")
  await expect(name).toHaveValue("--")
})

test("guest donation excludes student data and a QR load error leaves transfer details", async ({ page }) => {
  await page.route("https://img.vietqr.io/**", route => route.fulfill({ status: 404 }))
  await page.route(`**${endpoint}`, async route => {
    expect(route.request().postDataJSON()).toEqual({ donorType: "guest", amount: 50_000 })
    await route.fulfill({ status: 201, json: receipt })
  })
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByText("Tình nguyện viên online", { exact: true }).click()
  await section.getByLabel("Mã số sinh viên").fill("DO-NOT-SEND")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
  await section.getByLabel("Email nhận giấy chứng nhận").fill(studentEmail)
  await section.getByRole("radio", { name: "Khách ủng hộ" }).check()
  await expect(section.getByLabel("Mã số sinh viên")).toHaveCount(0)
  await expect(section.getByLabel("Email nhận giấy chứng nhận")).toHaveCount(0)
  await section.getByLabel("Số tiền ủng hộ").fill("50000")
  await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
  await expect(section.getByRole("alert")).toContainText("Ảnh VietQR chưa tải được")
  await expect(section.getByRole("button", { name: "Tải ảnh QR", exact: true })).toBeEnabled()
  await expect(section.getByText(receipt.transferCode, { exact: true })).toBeVisible()
  await expect(section.getByText(receipt.recipient.accountNumber, { exact: true })).toBeVisible()
})

test("closed VietQR does not show a deposit form or a fallback account", async ({ page }) => {
  const campaignOrigin = new URL(
    process.env.NEXT_PUBLIC_CAMPAIGN_2027_API_BASE_URL?.trim() || "https://api-xtn.lcdkhoacntt-dut.page",
  ).origin
  await page.route(`**${endpoint}/config`, route => {
    expect(new URL(route.request().url()).origin).toBe(campaignOrigin)
    return route.fulfill({ json: { enabled: false, minAmount: 5_000 } })
  })
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await expect(section.getByRole("heading", { name: "Kênh ủng hộ 2027 chưa mở" })).toBeVisible()
  await expect(section.getByRole("form", { name: "Tạo khoản ủng hộ 2027" })).toHaveCount(0)
  await expect(section.getByRole("img", { name: /Mã VietQR/ })).toHaveCount(0)
})
