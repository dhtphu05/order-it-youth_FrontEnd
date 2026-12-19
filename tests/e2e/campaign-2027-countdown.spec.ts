import { expect, test, type Page } from "@playwright/test"

const departure = "2027-01-23T04:00:00+07:00"

async function pauseClock(page: Page, time: string) {
  const now = new Date(time)
  await page.clock.install({ time: now.getTime() - 60_000 })
  await page.clock.pauseAt(now)
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.route("**/api/**", route => {
    if (new URL(route.request().url()).pathname.endsWith("/donations/config")) {
      return route.fulfill({ json: { enabled: false, minAmount: 5_000 } })
    }
    return route.fulfill({ status: 503, json: { message: "No live API requests in tests" } })
  })
})

test("the hero counts down to the fixed departure and updates every second", async ({ page }) => {
  await pauseClock(page, "2027-01-22T01:56:56+07:00")
  await page.goto("/")

  const hero = page.locator(".xtn27-hero")
  await expect(hero.locator(`time[datetime="${departure}"]`)).toBeVisible()
  const timer = hero.getByRole("timer", { name: "Đếm ngược đến giờ khởi hành", exact: true })
  await expect(timer.locator("dd")).toHaveText(["01", "02", "03", "04"])
  await page.clock.runFor(1_000)
  await expect(timer.locator("dd")).toHaveText(["01", "02", "03", "03"])
})

test("the departure stays in Vietnam time when the browser uses another timezone", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, timezoneId: "America/Los_Angeles", reducedMotion: "reduce" })
  try {
    const page = await context.newPage()
    await page.route("**/api/**", route => route.fulfill({ status: 503, json: {} }))
    await pauseClock(page, "2027-01-23T03:00:00+07:00")
    await page.goto("/")
    const hero = page.locator(".xtn27-hero")
    await expect(hero.locator(`time[datetime="${departure}"]`)).toHaveText("04:00 23/01/2027")
    await expect(hero.getByRole("timer", { name: "Đếm ngược đến giờ khởi hành", exact: true }).locator("dd"))
      .toHaveText(["00", "01", "00", "00"])
  } finally {
    await context.close()
  }
})

test("the countdown stops at departure and remains finished after reloading", async ({ page }) => {
  await pauseClock(page, "2027-01-23T03:59:59+07:00")
  await page.goto("/")
  const timer = page.locator(".xtn27-hero").getByRole("timer", { name: "Đếm ngược đến giờ khởi hành", exact: true })
  await expect(timer.locator("dd")).toHaveText(["00", "00", "00", "01"])
  await page.clock.runFor(1_000)
  await expect(timer).toContainText("Đã đến giờ khởi hành")
  await page.clock.runFor(1_000)
  await expect(timer).toContainText("Đã đến giờ khởi hành")
  await page.reload()
  await expect(timer).toContainText("Đã đến giờ khởi hành")
  await expect(page.locator(`.xtn27-hero time[datetime="${departure}"]`)).toBeVisible()
})
