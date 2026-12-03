import gsap from "gsap"

export function startProgramMotion(root: HTMLElement, desktop: boolean) {
  root.querySelectorAll<HTMLElement>("[data-xtn27-program-chapter]").forEach((chapter, index) => {
    const frame = chapter.querySelector<HTMLElement>(".xtn27-program-photo-frame")
    const image = frame?.querySelector("img")
    const art = chapter.querySelector<HTMLElement>("[data-xtn27-program-art]")
    if (!frame || !image) return

    const direction = index % 2 === 0 ? 1 : -1
    const timeline = gsap.timeline({
      defaults: { ease: "none", duration: 1 },
      scrollTrigger: {
        trigger: frame,
        start: "top 95%",
        end: "bottom 23%",
        scrub: 0.32,
      },
    })

    timeline.fromTo(image, { scale: 1.19, yPercent: -4 }, { scale: 1.015, yPercent: 0 }, 0)

    if (art) {
      const distance = desktop ? 48 : 37
      timeline.fromTo(art, {
        xPercent: -direction * distance,
        yPercent: -16,
        rotation: -direction * 9,
      }, {
        xPercent: direction * distance,
        yPercent: 16,
        rotation: direction * 8,
      }, 0)
    }
  })
}
