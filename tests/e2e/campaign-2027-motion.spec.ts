import { expect, test, type Locator } from "@playwright/test"

const archiveHeading = "#nhin-lai-2026 .xtn27-archive-heading"

function inlineOpacity(locator: Locator) {
  return locator.evaluate((element: HTMLElement) => Number(element.style.opacity || "1"))
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.route("**/api/campaigns/2027/**", (route) => route.fulfill({ status: 503 }))
})

test("sections reveal on scroll and reset when the reader goes back up", async ({ page }) => {
  await page.goto("/2027")
  const heading = page.locator(archiveHeading)
  await expect(heading).not.toBeInViewport()
  await expect.poll(() => inlineOpacity(heading)).toBeLessThan(1)

  await heading.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }))
  await expect(heading).toBeInViewport()
  await expect(heading).toHaveCSS("opacity", "1")

  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
  await expect(heading).not.toBeInViewport()
  await expect.poll(() => inlineOpacity(heading)).toBeLessThan(1)

  const recapLink = heading.getByRole("link", { name: "Xem bản tổng kết 2026" })
  await recapLink.evaluate((link: HTMLElement) => link.focus({ preventScroll: true }))
  await expect(recapLink).toBeFocused()
  await expect(heading).toHaveCSS("opacity", "1")
})

test("reduced motion clears the scroll animation and leaves section links usable", async ({ page }) => {
  await page.goto("/2027")
  const heading = page.locator(archiveHeading)
  await expect.poll(() => inlineOpacity(heading)).toBeLessThan(1)

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(heading).toHaveCSS("opacity", "1")
  await expect(heading).toHaveCSS("transform", "none")

  const recapLink = heading.getByRole("link", { name: "Xem bản tổng kết 2026" })
  await recapLink.focus()
  await expect(recapLink).toBeFocused()
  await expect(recapLink).toBeInViewport()
  await expect(recapLink).toHaveAttribute("href", "/showcase-2026")
})

test("enabling motion midpage keeps preceding sections animated on the next pass", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/2027#khoanh-khac")
  const heading = page.locator(archiveHeading)
  await expect(page.getByRole("heading", { name: "Khoảnh khắc từ A Lưới" })).toBeInViewport()
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect.poll(() => inlineOpacity(page.locator("#sao-ke .xtn27-ledger-panel"))).toBeLessThan(1)

  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
  await expect.poll(() => inlineOpacity(heading)).toBeLessThan(1)
  await heading.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }))
  await expect(heading).toHaveCSS("opacity", "1")
})

test("a direct gallery link keeps the heading readable and the lightbox keyboard accessible", async ({ page }) => {
  await page.goto("/2027#khoanh-khac")
  const gallery = page.getByRole("region", { name: "Khoảnh khắc từ A Lưới" })
  await expect(gallery.getByRole("heading")).toBeInViewport()
  await expect.poll(() => inlineOpacity(page.locator("#sao-ke .xtn27-ledger-panel"))).toBeLessThan(1)
  await expect(gallery.locator(".xtn27-photo-story-heading")).toHaveCSS("opacity", "1")

  const photo = gallery.getByRole("link", { name: /^Xem ảnh:/ }).first()
  await photo.focus()
  await expect(photo).toBeInViewport()
  await photo.press("Enter")
  await expect(page.getByRole("button", { name: "Đóng ảnh" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(photo).toBeFocused()
})
