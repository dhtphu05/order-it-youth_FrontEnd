import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

export function startCampaignArt(root: HTMLElement, desktop: boolean) {
  const stage = root.querySelector<HTMLElement>("[data-xtn27-art-stage]")
  const flight = stage?.querySelector<HTMLElement>("[data-xtn27-art-flight]")
  const stops = Array.from(root.querySelectorAll<HTMLElement>("[data-xtn27-art-stop]"))
  if (!stage || !flight || stops.length < 2) return

  const actors = [
    { kind: "cloud", side: -1, center: .2, sweep: -.23, tilt: 4 },
    { kind: "ribbon", side: 1, center: .22, sweep: -.28, tilt: 11 },
    { kind: "foliage", side: 1, center: .38, sweep: -.08, tilt: 17 },
  ].flatMap(({ kind, ...path }) => {
    const layer = flight.querySelector<HTMLElement>(`[data-xtn27-art="${kind}"]`)
    if (!layer) return []

    gsap.set(layer, { x: 0, xPercent: -50, yPercent: -50, rotation: 0, scale: 1 })
    return [{
      ...path,
      x: gsap.quickSetter(layer, "x", "px"),
      rotate: gsap.quickSetter(layer, "rotation", "deg"),
      scaleX: gsap.quickSetter(layer, "scaleX"),
      scaleY: gsap.quickSetter(layer, "scaleY"),
    }]
  })

  gsap.set(flight, { y: 0, opacity: 0 })
  const move = gsap.quickSetter(flight, "y", "px")
  const fade = gsap.quickSetter(flight, "opacity")
  let stageTop = 0
  let width = 0
  let halfView = 0
  let cues: { y: number; before: number; after: number; side: number; scale: number }[] = []
  let active = false
  let currentScale = 1

  const paint = (scroll: number) => {
    const viewCenter = scroll - stageTop + halfView
    const cue = cues.find(({ y, before, after }) => viewCenter >= y - before && viewCenter < y + after)
    if (Boolean(cue) !== active) {
      active = Boolean(cue)
      stage.toggleAttribute("data-xtn27-art-active", active)
    }
    if (!cue) {
      fade(0)
      return
    }

    const distance = viewCenter - cue.y
    const progress = distance / (distance < 0 ? cue.before : cue.after)
    const edge = Math.min(1, (1 - Math.abs(progress)) / .45)
    fade(edge * edge * (3 - 2 * edge))
    move(cue.y + (progress * (desktop ? 52 : 34) + 24) * cue.scale - 24)

    actors.forEach(({ side, center, sweep, tilt, x, rotate, scaleX, scaleY }) => {
      const direction = side * cue.side
      const travel = progress * sweep * (desktop ? 1 : .73)
      x(width * (.5 + direction * (center + travel)))
      rotate(direction * (progress * tilt - tilt / 3))
      if (cue.scale !== currentScale) {
        scaleX(cue.scale)
        scaleY(cue.scale)
      }
    })
    currentScale = cue.scale
  }

  const measure = (scroll: number) => {
    const top = stage.getBoundingClientRect().top
    stageTop = top + window.scrollY
    width = stage.clientWidth
    halfView = window.innerHeight / 2
    const radius = halfView * .81
    const positions = stops.map((stop) => stop.getBoundingClientRect().top - top)
    // Cap adjacent paths at their midpoint so a short section still has two distinct seams.
    cues = positions.map((y, index) => ({
      y,
      before: Math.min(radius, (y - (positions[index - 1] ?? -Infinity)) / 2),
      after: Math.min(radius, ((positions[index + 1] ?? Infinity) - y) / 2),
      side: index % 2 === 0 ? 1 : -1,
      scale: stops[index].dataset.xtn27ArtStop === "compact" ? .64 : 1,
    }))
    paint(scroll)
  }

  ScrollTrigger.create({
    trigger: root,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (trigger) => paint(trigger.scroll()),
    onRefresh: (trigger) => measure(trigger.scroll()),
  })

  return () => stage.removeAttribute("data-xtn27-art-active")
}
