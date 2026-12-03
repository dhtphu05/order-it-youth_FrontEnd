import { expect, test } from "@playwright/test"

const date = /23\s*[–-]\s*24\s*\/\s*01\s*\/\s*2027/
const place = "Nam Trà My, Đà Nẵng"

test("the confirmed schedule is consistent across the campaign", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.route("https://www.youtube.com/embed/QPV-jBv8Uio", (route) => route.fulfill({ status: 204 }))
  await page.goto("/2027")

  const scheduleLink = page.locator('.xtn27-hero a[href="#lo-trinh"]')
  const intro = page.locator("#chien-dich")
  const route = page.locator("#lo-trinh")

  await expect(scheduleLink).toBeInViewport()
  for (const section of [scheduleLink, intro, route]) {
    await expect(section).toContainText(date)
    await expect(section).toContainText(place)
  }

  await scheduleLink.click()
  await expect(page).toHaveURL(/#lo-trinh$/)
  await expect(route.getByRole("heading", { level: 2 })).toBeInViewport()

  const question = page.locator("#thac-mac details").first()
  await question.locator("summary").press("Enter")
  await expect(question).toHaveAttribute("open", "")
  await expect(question.locator("p")).toBeVisible()
  await expect(question.locator("p")).toContainText(date)
  await expect(question.locator("p")).toContainText(place)
})
