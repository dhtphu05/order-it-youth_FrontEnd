import { expect, test, type Route } from "@playwright/test"

test.skip(
  process.env.CAMPAIGN_2027_SHOW_DONATIONS !== "1" || process.env.CAMPAIGN_2027_DEMO === "1",
  "Requires the build with cash donations enabled outside demo mode.",
)

const endpoint = "/api/campaigns/2027/donations"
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
      body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9s8AAAAASUVORK5CYII=", "base64"),
    })
  })
})

test("student donation retries with the same key and a private code can check confirmation", async ({ page }) => {
  const attempts: string[] = []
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
      await route.fulfill({ status: 201, json: receipt })
    }
  })
  await page.route(`**${endpoint}/${receipt.id}`, async route => {
    const request = route.request()
    expect(request.method()).toBe("GET")
    expect((await request.allHeaders()).authorization).toBe(`Bearer ${receipt.statusToken}`)
    expect(new URL(request.url()).search).toBe("")
    await route.fulfill({
      json: { amount: receipt.amount, transferCode: receipt.transferCode, status: "CONFIRMED" },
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
  expect(attempts).toHaveLength(2)
  expect(attempts[0]).toMatch(/^[\da-f-]{36}$/i)
  expect(attempts[1]).toBe(attempts[0])

  await section.getByText("Lưu mã tra cứu riêng", { exact: true }).click()
  const code = await section.getByLabel("Mã tra cứu riêng", { exact: true }).inputValue()
  expect(code).toBe(`${receipt.id}.${receipt.statusToken}`)
  await section.getByRole("button", { name: "Kiểm tra trạng thái" }).click()
  await expect(section.getByText("Đã xác nhận", { exact: true })).toBeVisible()
  await expect(section.getByRole("img", { name: /Mã VietQR/ })).toHaveCount(0)
  expect(page.url()).not.toContain(receipt.statusToken)

  await page.reload()
  await section.getByText("Tra cứu khoản ủng hộ đã tạo", { exact: true }).click()
  await section.getByLabel("Nhập mã tra cứu riêng").fill(code)
  await section.getByRole("button", { name: "Tra cứu trạng thái" }).click()
  await expect(section.getByText("Đã xác nhận", { exact: true })).toBeVisible()
  expect(page.url()).not.toContain(receipt.statusToken)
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
  await page.route(`**${endpoint}/config`, route => route.fulfill({ json: { enabled: false, minAmount: 5_000 } }))
  await page.goto("/#ung-ho")
  const section = page.locator("#ung-ho")
  await expect(section.getByRole("heading", { name: "Kênh ủng hộ 2027 chưa mở" })).toBeVisible()
  await expect(section.getByRole("form", { name: "Tạo khoản ủng hộ 2027" })).toHaveCount(0)
  await expect(section.getByRole("img", { name: /Mã VietQR/ })).toHaveCount(0)
})
