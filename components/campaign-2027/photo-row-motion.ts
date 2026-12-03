import gsap from "gsap"

const motionPreference = "(prefers-reduced-motion: no-preference)"
const pixelsPerSecond = 34
const photoLink = ".xtn27-photo-story-link"

export function canAnimatePhotoRows() {
  return window.matchMedia(motionPreference).matches
}

export function subscribeToPhotoMotion(update: () => void) {
  const media = window.matchMedia(motionPreference)
  media.addEventListener("change", update)
  return () => media.removeEventListener("change", update)
}

export function startPhotoRow(row: HTMLElement) {
  const direction = row.dataset.xtn27PhotoRow === "reverse" ? -1 : 1
  const firstCopy = row.querySelector('[data-xtn27-photo-copy="before"]')
  const firstOriginal = row.querySelector("[data-xtn27-photo-original]")
  if (!firstCopy || !firstOriginal) return

  let cycle = 0
  let position = 0
  let running = false
  let visible = false
  let hovered = window.matchMedia("(hover: hover)").matches && Boolean(row.querySelector(`${photoLink}:hover`))
  let focused = row.matches(":focus-visible") || Boolean(row.querySelector(":focus-visible"))
  let pointer: number | null = null
  let resumeTimer = 0

  function tick(_: number, delta: number) {
    // Stay between the identical leading and trailing copies. Both edges then wrap without a gap.
    position = gsap.utils.wrap(cycle, cycle * 2, position + direction * pixelsPerSecond * Math.min(delta, 50) / 1000)
    row.scrollLeft = position
  }

  function syncPlayback() {
    const shouldRun = visible && cycle > 0 && !hovered && !focused && pointer === null && !resumeTimer && !document.hidden
    if (running === shouldRun) return
    running = shouldRun

    if (running) {
      position = row.scrollLeft
      gsap.ticker.add(tick)
    } else {
      gsap.ticker.remove(tick)
    }
  }

  function pauseAfterInput() {
    window.clearTimeout(resumeTimer)
    resumeTimer = window.setTimeout(() => {
      resumeTimer = 0
      syncPlayback()
    }, 900)
    syncPlayback()
  }

  const inputLink = (target: EventTarget | null) => target instanceof Element ? target.closest(photoLink) : null
  const onPointerOver = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !inputLink(event.target)) return
    hovered = true
    syncPlayback()
  }
  const onPointerOut = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !inputLink(event.target)) return
    hovered = row.contains(inputLink(event.relatedTarget))
    syncPlayback()
  }
  const onFocus = (event: FocusEvent) => {
    focused = event.target instanceof Element && event.target.matches(":focus-visible")
    syncPlayback()
  }
  const onBlur = (event: FocusEvent) => {
    if (row.contains(event.relatedTarget as Node | null)) return
    focused = false
    syncPlayback()
  }
  const onKeyDown = () => {
    focused = true
    syncPlayback()
  }
  const onPointerDown = (event: PointerEvent) => {
    pointer = event.pointerId
    syncPlayback()
  }
  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return
    pointer = null
    if (event.pointerType === "mouse") syncPlayback()
    else pauseAfterInput()
  }
  const onWheel = (event: WheelEvent) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) pauseAfterInput()
  }

  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncPlayback()
  })
  const resize = new ResizeObserver(() => {
    const width = firstOriginal.getBoundingClientRect().left - firstCopy.getBoundingClientRect().left
    cycle = row.scrollWidth - row.clientWidth + 1 >= width * 2 ? width : 0
    if (running) position = row.scrollLeft
    syncPlayback()
  })
  viewport.observe(row)
  resize.observe(row)
  row.addEventListener("pointerover", onPointerOver)
  row.addEventListener("pointerout", onPointerOut)
  row.addEventListener("focusin", onFocus)
  row.addEventListener("focusout", onBlur)
  row.addEventListener("keydown", onKeyDown)
  row.addEventListener("pointerdown", onPointerDown)
  row.addEventListener("wheel", onWheel, { passive: true })
  window.addEventListener("pointerup", onPointerEnd)
  window.addEventListener("pointercancel", onPointerEnd)
  document.addEventListener("visibilitychange", syncPlayback)

  return () => {
    gsap.ticker.remove(tick)
    viewport.disconnect()
    resize.disconnect()
    window.clearTimeout(resumeTimer)
    row.removeEventListener("pointerover", onPointerOver)
    row.removeEventListener("pointerout", onPointerOut)
    row.removeEventListener("focusin", onFocus)
    row.removeEventListener("focusout", onBlur)
    row.removeEventListener("keydown", onKeyDown)
    row.removeEventListener("pointerdown", onPointerDown)
    row.removeEventListener("wheel", onWheel)
    window.removeEventListener("pointerup", onPointerEnd)
    window.removeEventListener("pointercancel", onPointerEnd)
    document.removeEventListener("visibilitychange", syncPlayback)
  }
}
