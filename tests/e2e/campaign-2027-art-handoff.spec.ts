import { expect, test, type Locator, type Page } from "@playwright/test"

const stageSelector = "[data-xtn27-art-stage]"
const ribbonSelector = '[data-xtn27-art="ribbon"]'

function showSeam(page: Page, id: string, viewportRatio = 0.5) {
  return page.locator(`#${id}[data-xtn27-art-stop]`).evaluate((section, ratio) => {
    const top = scrollY + section.getBoundingClientRect().top - innerHeight * ratio
    scrollTo({ top, behavior: "instant" })
  }, viewportRatio)
}

function horizontalCenter(art: Locator) {
  return art.evaluate((element) => {
    const { left, width } = element.getBoundingClientRect()
    return (left + width / 2) / innerWidth
  })
}

function artworkIsPainted(art: Locator) {
  return art.evaluate((element) => {
    const image = element.querySelector("img")
    if (!image?.naturalWidth) return false
    for (let layer: Element | null = image; layer; layer = layer.parentElement) {
      const style = getComputedStyle(layer)
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.04) return false
      if (layer.matches("[data-xtn27-art-stage]")) break
    }
    return true
  })
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.route("**/api/campaigns/2027/**", (route) => route.fulfill({ status: 503 }))
})

test("the same ribbon crosses between sections and returns when scrolling up", async ({ page }) => {
  await page.goto("/")
  const stage = page.locator(stageSelector)
  const ribbon = stage.locator(ribbonSelector)
  await expect(stage).toHaveAttribute("aria-hidden", "true")
  await expect(ribbon).toHaveCount(1)

  await showSeam(page, "nhin-lai-2026")
  await expect(ribbon).toBeInViewport({ ratio: 0.15 })
  await expect.poll(() => artworkIsPainted(ribbon)).toBe(true)
  await expect.poll(async () => {
    const offsetFromCenter = Math.abs(await horizontalCenter(ribbon) - 0.5)
    return Math.abs(offsetFromCenter - 0.22)
  }).toBeLessThan(0.06)
  const originalRibbon = await ribbon.elementHandle()
  const firstX = await horizontalCenter(ribbon)

  await showSeam(page, "khoanh-khac")
  await expect.poll(async () => Math.abs(await horizontalCenter(ribbon) - firstX)).toBeGreaterThan(0.3)
  await expect(ribbon).toBeInViewport({ ratio: 0.15 })
  await expect.poll(() => artworkIsPainted(ribbon)).toBe(true)
  expect(await originalRibbon.evaluate((element) => element.isConnected)).toBe(true)

  await showSeam(page, "nhin-lai-2026")
  await expect.poll(async () => Math.abs(await horizontalCenter(ribbon) - firstX)).toBeLessThan(0.12)
  await expect(ribbon).toBeInViewport({ ratio: 0.15 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test("the ribbon traverses one seam and only drifts while nearby", async ({ page }) => {
  await page.goto("/")
  const stage = page.locator(stageSelector)
  const ribbon = stage.locator(ribbonSelector)
  const idleArt = ribbon.locator(".xtn27-art-image")

  await showSeam(page, "nhin-lai-2026", 0.68)
  await expect(ribbon).toBeInViewport({ ratio: 0.15 })
  await expect.poll(() => artworkIsPainted(ribbon)).toBe(true)
  await expect(idleArt).toHaveCSS("animation-play-state", "running")
  const firstPosition = await horizontalCenter(ribbon)
  const firstTransform = await idleArt.evaluate((element) => getComputedStyle(element).transform)
  await expect(idleArt).not.toHaveCSS("transform", firstTransform)

  await showSeam(page, "nhin-lai-2026", 0.32)
  await expect.poll(async () => Math.abs(await horizontalCenter(ribbon) - firstPosition)).toBeGreaterThan(0.12)
  await expect(ribbon).toBeInViewport({ ratio: 0.15 })

  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
  await expect(idleArt).toHaveCSS("animation-play-state", "paused")
})

test("reducing motion stops the artwork and keeps section links available", async ({ page }) => {
  await page.goto("/")
  const stage = page.locator(stageSelector)
  await expect(stage).toHaveCount(1)
  await showSeam(page, "khoanh-khac")
  await expect(stage.locator(ribbonSelector)).toBeInViewport({ ratio: 0.15 })

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(stage).toBeHidden()
  await page.goto("/#khoanh-khac")
  await expect(page.getByRole("heading", { name: "Khoảnh khắc từ A Lưới" })).toBeInViewport()
})

test("the artwork scales down in smaller gaps around controls", async ({ page }) => {
  await page.goto("/")
  const ribbon = page.locator(stageSelector).locator(ribbonSelector)
  await showSeam(page, "lo-trinh")
  await expect.poll(() => artworkIsPainted(ribbon)).toBe(true)
  await expect.poll(() => ribbon.evaluate((element) => {
    const { a, b } = new DOMMatrixReadOnly(getComputedStyle(element).transform)
    return Math.hypot(a, b)
  })).toBeLessThan(0.7)
})
