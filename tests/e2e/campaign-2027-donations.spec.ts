import { expect, test, type Route } from "@playwright/test"
import { campaign2027Demo, campaign2027DonationsVisible } from "../../components/campaign-2027/demo-config"

test.skip(
  !campaign2027DonationsVisible || campaign2027Demo,
  "Requires the build with cash donations enabled outside demo mode.",
)

const endpoint = "/api/campaigns/2027/donations"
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
    return route.fulfill({ json: { enabled: true, minAmount: 5_000 } })
  }
  return route.fulfill({ status: 503, json: { message: "No live API requests in tests" } })
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", mockedApi)
  await page.route("https://img.vietqr.io/**", async route => {
    await route.fulfill({
      contentType: "image/png",
      body: Buffer.from(fixtureQrPng, "base64"),
    })
  })
})

test("student donation retries with the same key and a private code can check confirmation", async ({ page }) => {
  const attempts: string[] = []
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
    })
    attempts.push((await request.allHeaders())["idempotency-key"])
    if (attempts.length === 1) {
      await route.fulfill({ status: 503, json: {} })
    } else {
      await route.fulfill({ status: 201, json: { ...receipt, transferContent: studentTransferContent, qrUrl: `data:image/png;base64,${fixtureQrPng}` } })
    }
  })
  await page.route(`**${endpoint}/${receipt.id}`, async route => {
    const request = route.request()
    expect(request.method()).toBe("GET")
    expect((await request.allHeaders()).authorization).toBe(`Bearer ${receipt.statusToken}`)
    expect(new URL(request.url()).search).toBe("")
    await route.fulfill({
      json: { amount: receipt.amount, transferCode: receipt.transferCode, transferContent: studentTransferContent, status: "CONFIRMED" },
    })
  })
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await section.getByLabel("Số tiền ủng hộ").fill("50000")
  await section.getByLabel("Họ và tên", { exact: true }).fill("Sinh Viên Mẫu")
  await section.getByLabel("Mã số sinh viên").fill("TEST2027")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
  const create = section.getByRole("button", { name: "Tạo mã VietQR" })
  await create.click()
  await expect(section.getByRole("alert")).toContainText("Chưa thể tạo mã VietQR")
  await create.click()
  await expect(section.getByText("Chờ ban tổ chức xác nhận", { exact: true })).toBeVisible()
  await expect(section.getByRole("img", { name: /Mã VietQR/ })).toBeVisible()
  await expect(section.getByText(receipt.recipient.accountName, { exact: true })).toBeVisible()
  await expect(section.getByText(studentTransferContent, { exact: true })).toBeVisible()
  await section.getByRole("button", { name: "Sao chép nội dung" }).click()
  await expect(page.locator("html")).toHaveAttribute("data-copied-text", studentTransferContent)
  expect(attempts).toHaveLength(2)
  expect(attempts[0]).toMatch(/^[\da-f-]{36}$/i)
  expect(attempts[1]).toBe(attempts[0])

  await section.getByText("Lưu mã tra cứu riêng", { exact: true }).click()
  const code = await section.getByLabel("Mã tra cứu riêng", { exact: true }).inputValue()
  expect(code).toBe(`${receipt.id}.${receipt.statusToken}`)
  await section.getByRole("button", { name: "Kiểm tra trạng thái" }).click()
  await expect(section.getByText("Đã xác nhận", { exact: true })).toBeVisible()
  await expect(section.getByText(studentTransferContent, { exact: true })).toBeVisible()
  await expect(section.getByRole("img", { name: /Mã VietQR/ })).toHaveCount(0)
  expect(page.url()).not.toContain(receipt.statusToken)

  await page.reload()
  await section.getByText("Tra cứu khoản ủng hộ đã tạo", { exact: true }).click()
  await section.getByLabel("Nhập mã tra cứu riêng").fill(code)
  await section.getByRole("button", { name: "Tra cứu trạng thái" }).click()
  await expect(section.getByText("Đã xác nhận", { exact: true })).toBeVisible()
  await expect(section.getByText(studentTransferContent, { exact: true })).toBeVisible()
  expect(page.url()).not.toContain(receipt.statusToken)
})

test("shows the voluntary contribution tiers only to students", async ({ page }) => {
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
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
  const amount = section.getByLabel("Số tiền ủng hộ")
  await amount.fill("4999")
  await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
  await expect(amount).toBeFocused()
  await expect(amount).toHaveAttribute("aria-invalid", "true")
  await expect(section.getByText("Nhập MSSV hợp lệ, từ 3 đến 20 ký tự.")).toBeVisible()
  expect(attemptedCreates).toEqual([])
})

test("guides students to fix details that cannot form a valid bank memo", async ({ page }) => {
  await page.route(`**${endpoint}`, route => route.fulfill({
    status: 400,
    json: { code: "CAMPAIGN_2027_TRANSFER_CONTENT_INVALID", message: "Internal validation detail" },
  }))
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  const name = section.getByLabel("Họ và tên", { exact: true })
  await section.getByLabel("Số tiền ủng hộ").fill("50000")
  await name.fill("--")
  await section.getByLabel("Mã số sinh viên").fill("TEST2027")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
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
  await section.getByLabel("Mã số sinh viên").fill("DO-NOT-SEND")
  await section.getByLabel("Lớp", { exact: true }).fill("27T1")
  await section.getByRole("radio", { name: "Khách ủng hộ" }).check()
  await expect(section.getByLabel("Mã số sinh viên")).toHaveCount(0)
  await section.getByLabel("Số tiền ủng hộ").fill("50000")
  await section.getByRole("button", { name: "Tạo mã VietQR" }).click()
  await expect(section.getByRole("alert")).toContainText("Ảnh VietQR chưa tải được")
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
