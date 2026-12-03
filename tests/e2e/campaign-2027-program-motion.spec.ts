import { expect, test, type Locator } from "@playwright/test"

const chapterSelector = "#hoat-dong [data-xtn27-program-chapter]"
const artSelector = "[data-xtn27-program-art]"
const frameSelector = ".xtn27-program-photo-frame"

function showPhoto(frame: Locator, viewportRatio: number) {
  return expect.poll(() => frame.evaluate((element, ratio) => {
    const frame = element.getBoundingClientRect()
    const offset = frame.top + frame.height / 2 - innerHeight * ratio
    if (Math.abs(offset) < 2) return true
    scrollTo({ top: scrollY + offset, behavior: "instant" })
    return false
  }, viewportRatio)).toBe(true)
}

function readPose(chapter: Locator) {
  return chapter.evaluate((element, { artSelector, frameSelector }) => {
    const photo = element.querySelector(`${frameSelector} img`)
    const art = element.querySelector(artSelector)
    if (!photo || !art) throw new Error("The chapter needs an archival photograph and a Canva layer")

    const photoMatrix = new DOMMatrixReadOnly(getComputedStyle(photo).transform)
    const artMatrix = new DOMMatrixReadOnly(getComputedStyle(art).transform)
    return { photoScale: Math.hypot(photoMatrix.a, photoMatrix.b), artX: artMatrix.m41 }
  }, { artSelector, frameSelector })
}

async function settledPose(chapter: Locator) {
  let previous: { photoScale: number; artX: number } | undefined
  let stableSince = 0
  let pose = { photoScale: 1, artX: 0 }

  await expect.poll(async () => {
    pose = await readPose(chapter)
    const stable = previous !== undefined &&
      Math.abs(pose.photoScale - previous.photoScale) < .002 &&
      Math.abs(pose.artX - previous.artX) < .75
    if (!stable) stableSince = performance.now()
    previous = pose
    return performance.now() - stableSince >= 450
  }, { intervals: [200, 250, 400] }).toBe(true)

  return pose
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.route("**/api/campaigns/2027/**", (route) => route.fulfill({ status: 503 }))
})

test("Canva artwork and archival photos move reversibly inside all three program chapters", async ({ page }) => {
  test.setTimeout(45_000)
  await page.goto("/2027#hoat-dong")
  await page.evaluate(() => document.fonts.ready)
  const chapters = page.locator(chapterSelector)
  await expect(chapters).toHaveCount(3)

  for (const chapter of await chapters.all()) {
    const frame = chapter.locator(frameSelector)
    const art = chapter.locator(artSelector).first()
    await expect(art).toHaveCSS("pointer-events", "none")
    await showPhoto(frame, .68)
    await expect(frame).toBeInViewport({ ratio: .12 })
    await expect(art).toHaveAttribute("style", /transform:/)
    await expect(frame.locator("img")).toHaveAttribute("style", /transform:/)
    const earlier = await settledPose(chapter)

    await showPhoto(frame, .28)
    await expect(frame).toBeInViewport({ ratio: .12 })
    const later = await settledPose(chapter)
    expect(Math.abs(later.artX - earlier.artX)).toBeGreaterThan(12)
    expect(Math.abs(later.photoScale - earlier.photoScale)).toBeGreaterThan(.01)

    await showPhoto(frame, .68)
    await expect.poll(async () => {
      const reversed = await readPose(chapter)
      return Math.max(Math.abs(reversed.artX - earlier.artX) / 2, Math.abs(reversed.photoScale - earlier.photoScale) / .005)
    }).toBeLessThan(1)
  }

  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test("changing to reduced motion clears chapter transforms and preserves the Sẻ chia link", async ({ page }) => {
  await page.goto("/2027#se-chia")
  const chapter = page.locator(`${chapterSelector}#se-chia`)
  const photo = chapter.locator(`${frameSelector} img`)
  const art = chapter.locator(artSelector).first()
  await expect(art).toHaveAttribute("style", /transform:/)
  await expect(photo).toHaveAttribute("style", /transform:/)

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect.poll(() => art.evaluate((element: HTMLElement) => element.style.transform)).toBe("")
  await expect.poll(() => photo.evaluate((element: HTMLElement) => element.style.transform)).toBe("")
  await expect(chapter.getByRole("heading", { name: "Thăm hỏi và trao quà Tết" })).toBeVisible()
  await expect(chapter).toBeInViewport()
  await expect(page).toHaveURL(/#se-chia$/)
})
