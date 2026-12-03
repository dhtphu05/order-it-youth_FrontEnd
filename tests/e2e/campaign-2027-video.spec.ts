import { expect, test } from "@playwright/test"

const embedUrl = "https://www.youtube.com/embed/QPV-jBv8Uio"
const watchUrl = "https://www.youtube.com/watch?v=QPV-jBv8Uio"

test("the 2026 recap embeds the supplied video after the gallery", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.route(embedUrl, (route) => route.fulfill({
    contentType: "text/html",
    body: "<title>YouTube recap fixture</title><p>YouTube recap fixture</p>",
  }))
  await page.goto("/2027#video-recap-2026")

  const title = "Video recap Xuân Tình Nguyện 2026"
  const section = page.getByRole("region", { name: title })
  await expect(section.getByRole("heading", { name: title })).toBeInViewport()
  expect(await section.evaluate((node) => node.previousElementSibling?.id)).toBe("khoanh-khac")

  const player = section.locator("iframe")
  await expect(player).toHaveAttribute("src", embedUrl)
  await expect(player).toHaveAttribute("title", /Xuân Tình Nguyện 2026/i)
  await expect(player).toHaveAttribute("loading", "lazy")
  await expect(player).toHaveAttribute("allowfullscreen", "")
  await player.scrollIntoViewIfNeeded()
  await expect(section.frameLocator("iframe").getByText("YouTube recap fixture")).toBeVisible()
  await expect(section.getByRole("link", { name: "Mở trên YouTube" })).toHaveAttribute("href", watchUrl)

  const layout = await player.evaluate((node) => {
    const { width, height } = node.getBoundingClientRect()
    return { ratio: width / height, pageOverflow: document.documentElement.scrollWidth - innerWidth }
  })
  expect(layout.ratio).toBeCloseTo(16 / 9, 2)
  expect(layout.pageOverflow).toBeLessThanOrEqual(1)
})
