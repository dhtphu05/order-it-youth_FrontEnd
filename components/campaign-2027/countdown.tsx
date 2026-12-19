"use client"

import { useSyncExternalStore } from "react"
import { campaign2027 } from "./content"
import "./countdown.css"

const { departureAt } = campaign2027.schedule
const departure = new Date(departureAt)
const departureLabel = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
}).format(departure)
const units = ["Ngày", "Giờ", "Phút", "Giây"] as const

function getSecondsLeft() {
  return Math.max(0, Math.ceil((departure.getTime() - Date.now()) / 1000))
}

function subscribeToCountdown(update: () => void) {
  let timeout: number | undefined

  function tick() {
    const millisecondsLeft = departure.getTime() - Date.now()
    if (millisecondsLeft > 0) {
      timeout = window.setTimeout(tick, millisecondsLeft % 1000 || 1000)
    }
    update()
  }

  tick()
  return () => window.clearTimeout(timeout)
}

export default function CampaignCountdown() {
  const secondsLeft = useSyncExternalStore<number | null>(subscribeToCountdown, getSecondsLeft, () => null)
  const values = secondsLeft === null ? [] : [
    Math.floor(secondsLeft / 86_400),
    Math.floor(secondsLeft / 3_600) % 24,
    Math.floor(secondsLeft / 60) % 60,
    secondsLeft % 60,
  ]

  return (
    <div className="xtn27-countdown">
      <p className="xtn27-countdown-date">Khởi hành <time dateTime={departureAt}>{departureLabel}</time></p>
      <div className="xtn27-countdown-clock" role="timer" aria-label="Đếm ngược đến giờ khởi hành" aria-hidden={secondsLeft === null || undefined}>
        {secondsLeft === 0 ? (
          <p className="xtn27-countdown-finished">Đã đến giờ khởi hành</p>
        ) : (
          <dl className="xtn27-countdown-units">
            {units.map((unit, index) => (
              <div key={unit}>
                <dt>{unit}</dt>
                <dd>{values[index]?.toString().padStart(2, "0") ?? "––"}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  )
}
