import { expect, test, type Locator } from "@playwright/test"

const rowSelector = "[data-xtn27-photo-row]"
const copySelector = "[data-xtn27-photo-copy]"
const originalSelector = "[data-xtn27-photo-original]"

function offsets(rows: Locator) {
  return rows.evaluateAll((elements) => elements.map((element) => element.scrollLeft))
}

function showFirstTwoRows(rows: Locator) {
  return rows.evaluateAll(([first, second]) => {
    const top = first.getBoundingClientRect().top
    const bottom = second.getBoundingClientRect().bottom
    scrollBy({ top: (top + bottom - innerHeight) / 2, behavior: "instant" })
  })
}

function visiblePhoto(row: Locator, selector = ".xtn27-photo-story-link") {
  return row.evaluate((row, selector) => {
    const bounds = row.getBoundingClientRect()
    for (const link of row.querySelectorAll<HTMLAnchorElement>(selector)) {
      const photo = link.getBoundingClientRect()
      const left = Math.max(bounds.left, photo.left, 0)
      const right = Math.min(bounds.right, photo.right, innerWidth)
      const top = Math.max(bounds.top, photo.top, 0)
      const bottom = Math.min(bounds.bottom, photo.bottom, innerHeight)
      if (right - left < 60 || bottom - top < 20) continue

      const x = (left + right) / 2
      const y = (top + bottom) / 2
      if (link.contains(document.elementFromPoint(x, y))) return { x, y, href: link.getAttribute("href") }
    }
    throw new Error("The row needs a visible photo not covered by other page controls")
  }, selector)
}

test("adjacent gallery rows wrap and keep moving in opposite directions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/2027#khoanh-khac")
  const gallery = page.locator("#khoanh-khac")
  const rows = gallery.locator(rowSelector)
  await expect(rows).toHaveCount(3)
  await expect(rows.nth(0)).toHaveAttribute("data-xtn27-photo-row", "forward")
  await expect(rows.nth(1)).toHaveAttribute("data-xtn27-photo-row", "reverse")
  await expect(rows.nth(2)).toHaveAttribute("data-xtn27-photo-row", "forward")

  await expect(rows.first().locator(copySelector).first()).toBeAttached()
  await expect(gallery.getByRole("button", { name: /chuyển động/ })).not.toBeVisible()
  await page.mouse.move(0, 0)
  await showFirstTwoRows(rows)
  await expect(rows.nth(0)).toBeInViewport({ ratio: 0.15 })
  await expect(rows.nth(1)).toBeInViewport({ ratio: 0.15 })

  const seams = await rows.evaluateAll(([forward, reverse], originalSelector) => {
    if (!(forward instanceof HTMLElement) || !(reverse instanceof HTMLElement)) {
      throw new Error("The gallery needs two native scroll rows")
    }

    function cycleWidth(row: HTMLElement) {
      const start = row.firstElementChild?.getBoundingClientRect().left ?? 0
      const original = row.querySelector(originalSelector)?.getBoundingClientRect().left ?? start
      return original - start
    }

    function seek(row: HTMLElement, reverse: boolean) {
      const cycle = cycleWidth(row)
      row.focus({ preventScroll: true })
      row.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }))
      row.scrollLeft = reverse ? cycle + 8 : 2 * cycle - 8
      row.blur()
      return cycle
    }

    const forwardCycle = seek(forward, false)
    const reverseCycle = seek(reverse, true)
    return { forwardCycle, reverseCycle }
  }, originalSelector)
  expect(seams.forwardCycle).toBeGreaterThan(100)
  expect(seams.reverseCycle).toBeGreaterThan(100)

  await expect.poll(async () => {
    const [forward, reverse] = await offsets(rows)
    return forward < seams.forwardCycle * 1.5 && reverse > seams.reverseCycle * 1.5
  }).toBe(true)

  const [forwardStart, reverseStart] = await offsets(rows)
  await expect.poll(async () => {
    const [forward, reverse] = await offsets(rows)
    return Math.min(forward - forwardStart, reverseStart - reverse)
  }).toBeGreaterThan(5)
})

test("hovering a photo pauses only its row and leaving resumes it", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile-chrome", "This case exercises a hover-capable pointer.")
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/2027#khoanh-khac")
  const rows = page.locator(`#khoanh-khac ${rowSelector}`)
  await expect(rows).toHaveCount(3)
  await page.mouse.move(0, 0)
  await showFirstTwoRows(rows)
  const firstRow = rows.first()
  await expect(firstRow).toBeInViewport({ ratio: 0.15 })
  await expect(rows.nth(1)).toBeInViewport({ ratio: 0.15 })

  const [movingOffset] = await offsets(rows)
  await expect.poll(async () => Math.abs((await offsets(rows))[0] - movingOffset)).toBeGreaterThan(5)

  const point = await visiblePhoto(firstRow)
  await page.mouse.move(point.x, point.y)

  const [pausedOffset, otherOffset] = await offsets(rows)
  await expect.poll(async () => Math.abs((await offsets(rows))[1] - otherOffset)).toBeGreaterThan(5)
  expect(Math.abs((await offsets(rows))[0] - pausedOffset)).toBeLessThanOrEqual(2)

  const gutter = await firstRow.evaluate((row) => {
    const { left, top } = row.getBoundingClientRect()
    const x = left + 16
    const y = top + parseFloat(getComputedStyle(row).paddingTop) / 2
    const target = document.elementFromPoint(x, y)
    if (!row.contains(target) || target?.closest(".xtn27-photo-story-link")) {
      throw new Error("Expected a visible gutter outside the photo and still inside its row")
    }
    return { x, y }
  })
  await page.mouse.move(gutter.x, gutter.y)
  await expect.poll(async () => Math.abs((await offsets(rows))[0] - pausedOffset)).toBeGreaterThan(5)

  await firstRow.focus()
  await firstRow.press("ArrowLeft")
  await firstRow.evaluate((row) => { row.scrollLeft = 0 })
  const copy = await visiblePhoto(firstRow, '[data-xtn27-photo-copy="before"] .xtn27-photo-story-link')
  await page.mouse.click(copy.x, copy.y)
  await expect(page.getByRole("button", { name: "Đóng ảnh" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(firstRow.locator(`${originalSelector} a[href="${copy.href}"]`)).toBeFocused()
})

test("reduced motion keeps all gallery photos keyboard-accessible in native rows", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/2027#khoanh-khac")
  const gallery = page.locator("#khoanh-khac")
  const rows = gallery.locator(rowSelector)
  await expect(rows).toHaveCount(3)
  await expect(rows.locator(copySelector)).toHaveCount(0)
  await expect(gallery.getByRole("link", { name: /^Xem ảnh:/ })).toHaveCount(12)
  await expect(rows.nth(1)).toHaveCSS("overflow-x", "auto")
  expect(await rows.nth(1).evaluate((row) => row.scrollWidth - row.clientWidth)).toBeGreaterThan(10)
  expect(await offsets(rows)).toEqual([0, 0, 0])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)

  await rows.first().press("ArrowRight")
  await expect.poll(async () => (await offsets(rows))[0]).toBeGreaterThan(0)

  const photoLink = rows.nth(1).getByRole("link", { name: /^Xem ảnh:/ }).last()
  await photoLink.press("Enter")
  await expect(page.getByRole("button", { name: "Đóng ảnh" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(photoLink).toBeFocused()
  await expect(gallery.getByRole("button", { name: /chuyển động/ })).toHaveCount(0)
  await expect.poll(async () => (await offsets(rows))[1]).toBeGreaterThan(0)
})
