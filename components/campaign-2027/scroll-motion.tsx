"use client"

import { useRef } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { startCampaignArt } from "./art-handoff-motion"
import { startProgramMotion } from "./program-motion"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const revealSelector = "[data-xtn27-reveal]"
const staggerSelector = "[data-xtn27-stagger]"
const interactiveSelector = "a[href], button, input, select, textarea, summary, [tabindex]"

export default function CampaignScrollMotion() {
  const marker = useRef<HTMLSpanElement>(null)

  useGSAP(() => {
    const root = marker.current?.closest<HTMLElement>("[data-xtn27-motion-root]")
    if (!root) return

    const media = gsap.matchMedia(root)

    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 761px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return

      const { desktop } = conditions
      const anchorTarget = () => {
        const target = document.getElementById(window.location.hash.slice(1))
        return target !== root && root.contains(target) ? target : null
      }
      const initialAnchor = anchorTarget()
      const reveals: { trigger: HTMLElement; animation: gsap.core.Tween }[] = []
      const revealDistance = desktop ? 28 : 16

      // GSAP owns opacity and transform on reveal wrappers, or on direct children of a stagger group.
      const addReveal = (trigger: HTMLElement, elements: HTMLElement[]) => {
        if (!elements.length) return
        if (initialAnchor && (trigger.contains(initialAnchor) || initialAnchor.contains(trigger))) return

        const alreadyVisible = trigger.getBoundingClientRect().top <= window.innerHeight ||
          trigger.contains(document.activeElement)
        const animation = gsap.fromTo(elements, {
          opacity: 0.18,
          // Keep hit areas still while interactive groups fade in or receive focus.
          y: (_, element: HTMLElement) => {
            const interactive = element.matches('[data-xtn27-reveal="fade"]') ||
              element.matches(interactiveSelector) || element.querySelector(interactiveSelector)
            return interactive ? 0 : revealDistance
          },
        }, {
          immediateRender: !alreadyVisible,
          opacity: 1,
          y: 0,
          ease: "power2.out",
          duration: desktop ? 0.58 : 0.45,
          stagger: desktop ? 0.07 : 0.04,
          scrollTrigger: {
            trigger,
            start: "top 94%",
            toggleActions: "play none none reverse",
          },
        })

        if (alreadyVisible) animation.progress(1).pause()
        reveals.push({ trigger, animation })
      }

      root.querySelectorAll<HTMLElement>(revealSelector).forEach((element) => {
        if (!element.parentElement?.matches(staggerSelector)) addReveal(element, [element])
      })
      root.querySelectorAll<HTMLElement>(staggerSelector).forEach((group) => {
        const items = Array.from(group.children).filter((child) => child instanceof HTMLElement)
        addReveal(group, items)
      })

      const showFocused = (event: FocusEvent) => {
        const target = event.target
        if (!(target instanceof HTMLElement)) return

        reveals.forEach(({ trigger, animation }) => {
          if (trigger.contains(target)) animation.progress(1).pause()
        })
      }
      const showAnchor = () => {
        const target = anchorTarget()
        if (!target) return

        reveals.forEach(({ trigger, animation }) => {
          if (trigger.contains(target) || target.contains(trigger)) animation.progress(1).pause()
        })
      }

      root.addEventListener("focusin", showFocused)
      window.addEventListener("hashchange", showAnchor)

      const stopArt = startCampaignArt(root, Boolean(desktop))
      startProgramMotion(root, Boolean(desktop))

      // Donation results and statement pages can shift later sections without a viewport resize.
      const layoutObserver = new ResizeObserver(() => ScrollTrigger.refresh(true))
      layoutObserver.observe(root)

      return () => {
        stopArt?.()
        layoutObserver.disconnect()
        root.removeEventListener("focusin", showFocused)
        window.removeEventListener("hashchange", showAnchor)
      }
    })
  }, { scope: marker })

  return <span hidden ref={marker} />
}
