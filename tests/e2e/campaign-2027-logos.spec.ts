import { expect, test } from "@playwright/test"

const organizerMarks = ["it-faculty", "it-media", "campaign-mark"]
const campaignMarks = ["bach-khoa-da-nang", "doan-truong", ...organizerMarks]
const markGroups = [
  { selector: ".xtn27-organizer-credit-marks", marks: campaignMarks },
  { selector: ".xtn27-organizers-marks", marks: organizerMarks },
  { selector: ".xtn27-footer-marks", marks: campaignMarks },
]

for (const width of [360, 1440]) {
  test(`each section shows its intended Canva marks in order at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.route("https://www.youtube.com/embed/QPV-jBv8Uio", (route) => route.fulfill({ status: 204 }))
    await page.goto("/2027#ban-to-chuc")
    await expect(page.getByRole("heading", { name: "Ban tổ chức", exact: true })).toBeInViewport()

    for (const { selector, marks } of markGroups) {
      const group = page.locator(selector)
      const images = group.locator("img")
      await expect(images).toHaveCount(marks.length)
      await group.scrollIntoViewIfNeeded()
      await expect.poll(() => images.evaluateAll((nodes) =>
        nodes.every((node) => node instanceof HTMLImageElement && node.complete && node.naturalWidth > 0),
      )).toBe(true)

      const assets = await images.evaluateAll((nodes) => nodes.map((node) => {
        const image = node as HTMLImageElement
        const source = new URL(image.currentSrc)
        const path = source.searchParams.get("url") ?? source.pathname
        const { left, right, width, height } = image.getBoundingClientRect()
        return { path, left, right, width, height }
      }))

      for (const [index, asset] of assets.entries()) {
        expect(asset.path).toContain(marks[index])
        expect(asset.width).toBeGreaterThan(0)
        expect(asset.height).toBeGreaterThan(0)
        expect(asset.left).toBeGreaterThanOrEqual(-1)
        expect(asset.right).toBeLessThanOrEqual(width + 1)
      }
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  })
}
