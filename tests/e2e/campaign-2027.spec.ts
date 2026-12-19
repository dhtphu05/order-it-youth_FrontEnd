import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const donationsHidden = process.env.CAMPAIGN_2027_SHOW_DONATIONS === "0"

test.beforeEach(async ({ page }) => {
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === "/api/campaigns/2027/donations/config") {
      return route.fulfill({ json: { enabled: false, minAmount: 5000 } })
    }
    if (path === "/api/donations") {
      return route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0, pages: 0 } } })
    }
    return route.abort()
  })
})

test("disabling cash donations hides their sections and navigation while keeping the shop", async ({ page }) => {
  test.skip(!donationsHidden, "Requires CAMPAIGN_2027_SHOW_DONATIONS=0.")
  const donationRequests: string[] = []
  page.on("request", (request) => {
    const { pathname } = new URL(request.url())
    if (/^\/api\/campaigns\/2027\/donations(?:\/|$)/.test(pathname)) donationRequests.push(pathname)
  })

  await page.goto("/")
  await expect(page.locator("#ung-ho, #sao-ke")).toHaveCount(0)
  await expect(page.locator('a[href$="#ung-ho"], a[href$="#sao-ke"]')).toHaveCount(0)
  await expect(page.locator("#thac-mac")).not.toContainText(/VietQR|Mình kiểm tra khoản ủng hộ bằng cách nào\?/i)
  await expect(page.locator("#gian-hang").getByRole("heading", { name: "Gian hàng gây quỹ" })).toBeVisible()
  await expect(page.locator("#gian-hang").getByRole("link", { name: "Đặt đơn", exact: true })).toBeVisible()
  expect(donationRequests).toEqual([])
})

test("both 2026 pages link to the current campaign homepage", async ({ page }) => {
  for (const home of ["/2026", "/showcase-2026"]) {
    await page.goto(home)
    await page.getByRole("navigation", { name: "Phiên bản chiến dịch" })
      .getByRole("link", { name: "Chiến dịch 2027", exact: true }).click()
    await expect(page).toHaveURL("/")
    const tabs = page.getByRole("navigation", { name: "Phiên bản chiến dịch" })
    await expect(tabs.getByRole("link", { name: "Chiến dịch 2027" }))
      .toHaveAttribute("aria-current", "page")
    await expect(page.getByRole("heading", { name: "Dệt Nắng Miền Quế", level: 1 })).toBeVisible()
    await expect(tabs.getByRole("link", { name: "Chiến dịch 2026", exact: true })).toHaveAttribute("href", "/2026")
    await expect(tabs.getByRole("link", { name: "Bản tổng kết", exact: true })).toHaveAttribute("href", "/showcase-2026")
  }
})

test("old 2027 links redirect to the homepage with their query and fragment", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/2027?source=archive#thac-mac")
  await expect(page).toHaveURL("/?source=archive#thac-mac")
  await expect(page.getByRole("heading", { name: "Câu hỏi thường gặp" })).toBeInViewport()
})

test("the official landscape fills the hero and its text layers move independently", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const backdrop = page.locator(".xtn27-hero-landscape")
  const textLayers = page.locator(".xtn27-hero-year, .xtn27-wordmark-lead, .xtn27-wordmark-trail, .xtn27-tagline")
  await expect(page.getByAltText("Vượt đèo mang nắng ấm, cùng bản đón xuân về")).toBeVisible()
  await expect(textLayers).toHaveCount(4)
  await expect.poll(() => textLayers.evaluateAll((nodes) => nodes.filter((node) => {
    const image = node instanceof HTMLImageElement ? node : node.querySelector("img")
    return image && image.naturalWidth > 0
  }).length)).toBe(4)

  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const box = await backdrop.boundingBox()
    expect(box?.x).toBe(0)
    expect(box?.width).toBe(width)
  }

  const layerTransforms = () => textLayers.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).transform))
  await expect.poll(layerTransforms).toEqual(["none", "none", "none", "none"])
  if (await page.evaluate(() => CSS.supports("animation-timeline: view()"))) {
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.evaluate(() => scrollTo({ top: 300, behavior: "instant" }))
    await expect.poll(async () => new Set(["none", ...await layerTransforms()]).size).toBe(5)
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
    await expect.poll(() => textLayers.evaluateAll((nodes) => Math.max(...nodes.map((node) => {
      const transform = getComputedStyle(node).transform
      const matrix = new DOMMatrixReadOnly(transform === "none" ? undefined : transform)
      return Math.hypot(matrix.e, matrix.f)
    })))).toBeLessThan(0.01)
  }
})

test("campaign sections remain accessible on narrow screens with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.route("https://www.youtube.com/embed/QPV-jBv8Uio", (route) => route.fulfill({ status: 204 }))
  await page.goto("/#chien-dich")
  await expect(page.locator("#chien-dich h2")).toBeInViewport()
  await expect(page.locator("#nhin-lai-2026")).toContainText("Nhìn lại 2026 · A Lưới")
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  }
  await page.locator(".xtn27-header").getByRole("link", { name: "Gian hàng", exact: true }).click()
  await expect(page).toHaveURL("/#gian-hang")
  await expect(page.locator("#gian-hang h2")).toBeInViewport()
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
  expect(violations).toEqual([])
})

test("the 2027 chapters, organizer credits and campaign timeline are easy to reach", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const navigation = page.getByRole("navigation", { name: "Nội dung chiến dịch", exact: true })
  await navigation.getByRole("link", { name: "Hoạt động", exact: true }).click()
  await expect(page).toHaveURL(/#hoat-dong$/)
  const program = page.locator("#hoat-dong")
  await expect(program).toContainText("dự kiến")
  await program.getByRole("link", { name: "Sẻ chia" }).first().click()
  await expect(page).toHaveURL(/#se-chia$/)
  await expect(page.locator("#se-chia")).toContainText("Ảnh tư liệu · Xuân Tình Nguyện 2026")
  await navigation.getByRole("link", { name: "Ban tổ chức", exact: true }).click()
  await expect(page).toHaveURL(/#ban-to-chuc$/)
  const organizers = page.locator("#ban-to-chuc")
  await expect(organizers).toContainText("Liên chi Đoàn Khoa Công nghệ Thông tin")
  await expect(organizers.getByText("IT Media", { exact: true })).toBeVisible()
  await expect(organizers.locator('img[src*="it-media.webp"]')).toBeVisible()
  await expect(page.locator("#lo-trinh li")).toHaveCount(3)

  await page.setViewportSize({ width: 640, height: 340 })
  const menu = page.locator(".xtn27-mobile-menu")
  await menu.locator("summary").click()
  await menu.getByRole("link", { name: "Lộ trình" }).click()
  await expect(page).toHaveURL(/#lo-trinh$/)
  await expect(menu).not.toHaveAttribute("open", "")
})

test("the 2027 gallery opens from the keyboard and returns focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/#khoanh-khac")
  const photos = page.locator("#khoanh-khac").getByRole("link", { name: /^Xem ảnh:/ })
  await expect(photos).toHaveCount(12)
  const firstPhoto = photos.first()
  await firstPhoto.press("Enter")
  await expect(page.getByRole("button", { name: "Đóng ảnh" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(firstPhoto).toBeFocused()
})

test("the campaign header reaches the shop on the same page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const header = page.locator(".xtn27-header")
  await header.evaluate((element) => element.setAttribute("data-motion-test", "persistent"))
  const mobileMenu = header.locator(".xtn27-mobile-menu")
  if (await mobileMenu.isVisible()) await mobileMenu.locator("summary").click()
  const shopLink = header.getByRole("link", { name: "Gian hàng", exact: true })
  await expect(shopLink).toHaveAttribute("href", "#gian-hang")
  await shopLink.click()
  await expect(page).toHaveURL("/#gian-hang")
  await expect(page.getByRole("heading", { name: "Gian hàng gây quỹ", level: 2 })).toBeInViewport()
  await expect(header.locator('.xtn27-desktop-sections a[href="#gian-hang"]')).toHaveAttribute("aria-current", "location")
  await expect(header).toHaveAttribute("data-motion-test", "persistent")
})

test("a direct shop link stays in view when the preceding VietQR panel loads", async ({ page }) => {
  test.skip(donationsHidden || process.env.CAMPAIGN_2027_DEMO === "1", "Requires the live VietQR panel.")
  await page.emulateMedia({ reducedMotion: "reduce" })
  let releaseConfig!: () => void
  const pendingConfig = new Promise<void>(resolve => { releaseConfig = resolve })
  await page.route("**/api/campaigns/2027/donations/config", async route => {
    await pendingConfig
    await route.fulfill({ json: { enabled: true, minAmount: 5000 } })
  })

  const shop = page.getByRole("heading", { name: "Gian hàng gây quỹ", level: 2 })
  try {
    await page.goto("/#gian-hang")
    await expect(shop).toBeInViewport()
  } finally {
    releaseConfig()
  }
  await expect(page.getByRole("img", { name: "Mã VietQR ủng hộ trực tiếp", exact: true })).toBeVisible()
  await expect(shop).toBeInViewport()
})

test("the fixed donation shortcut stays visible while reading the landing page", async ({ page }) => {
  test.skip(donationsHidden, "Requires the build with cash donations enabled.")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const openingSections = page.locator("#noi-dung-2027 .xtn27-hero, #chien-dich, #ung-ho, #gian-hang")
  expect(await openingSections.evaluateAll(sections => sections.map(section => section.id || "hero"))).toEqual([
    "hero", "chien-dich", "ung-ho", "gian-hang",
  ])
  const shortcut = page.getByRole("link", { name: "Ủng hộ chiến dịch", exact: true })
  await expect(shortcut).toHaveCSS("position", "fixed")
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
    const original = await shortcut.boundingBox()
    await page.locator("#hoat-dong").evaluate((section) => section.scrollIntoView({ behavior: "instant" }))
    await expect(shortcut).toBeInViewport()
    const scrolled = await shortcut.boundingBox()
    expect(scrolled?.y).toBe(original?.y)
  }

  await shortcut.press("Enter")
  await expect(page).toHaveURL("/#ung-ho")
  await expect(page.getByRole("heading", { name: "Gửi chút nắng về Nam Trà My" })).toBeInViewport()
})

test.describe("before hydration", () => {
  test.use({ javaScriptEnabled: false })

  test("the landing still has a complete story and reachable links", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.locator("#hoat-dong h2")).toBeVisible()
    await expect(page.locator("#ban-to-chuc h2")).toBeVisible()
    await page.locator("#thac-mac summary").first().click()
    await expect(page.locator("#thac-mac details[open]")).toHaveCount(1)
    await expect(page.getByRole("link", { name: "Xem bản tổng kết 2026" })).toHaveAttribute("href", "/showcase-2026")
    await expect(page.locator("#gian-hang h2")).toBeVisible()
  })
})
