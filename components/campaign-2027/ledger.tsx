"use client"

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { campaign2027Artwork } from "@/components/campaign-2027/content"
import { getDonation2027Ledger, type Donation2027Ledger } from "@/lib/api/campaign-2027-donations"

import "./ledger.css"

const amountFormat = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
})
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
})
const countFormat = new Intl.NumberFormat("vi-VN")
const lastPageLimit = 10_000

const demoRows: Donation2027Ledger["data"] = [
  { confirmedDate: "2027-01-16", amount: 200_000 },
  { confirmedDate: "2027-01-16", amount: 100_000 },
  { confirmedDate: "2027-01-15", amount: 350_000 },
  { confirmedDate: "2027-01-15", amount: 50_000 },
  { confirmedDate: "2027-01-14", amount: 500_000 },
  { confirmedDate: "2027-01-14", amount: 150_000 },
  { confirmedDate: "2027-01-13", amount: 75_000 },
  { confirmedDate: "2027-01-13", amount: 200_000 },
  { confirmedDate: "2027-01-12", amount: 100_000 },
  { confirmedDate: "2027-01-12", amount: 300_000 },
  { confirmedDate: "2027-01-11", amount: 50_000 },
  { confirmedDate: "2027-01-11", amount: 250_000 },
]
const demoPageSize = 6
const demoTotalAmount = demoRows.reduce((total, { amount }) => total + amount, 0)

function demoLedgerPage(page: number): Donation2027Ledger {
  return {
    data: demoRows.slice((page - 1) * demoPageSize, page * demoPageSize),
    meta: {
      page,
      limit: demoPageSize,
      total: demoRows.length,
      pages: Math.ceil(demoRows.length / demoPageSize),
      totalAmount: demoTotalAmount,
    },
  }
}

function LedgerTable({ ledger, demo }: { ledger: Donation2027Ledger; demo: boolean }) {
  return (
    <table className="xtn27-ledger-table">
      <caption className="sr-only">{demo ? "Danh sách khoản ủng hộ mẫu" : "Các khoản ủng hộ đã xác nhận năm 2027"}</caption>
      <thead>
        <tr>
          <th scope="col">{demo ? "Ngày minh họa" : "Ngày xác nhận"}</th>
          <th scope="col">Người ủng hộ</th>
          <th scope="col">Số tiền</th>
        </tr>
      </thead>
      <tbody key={ledger.meta.page}>
        {ledger.data.map(({ confirmedDate, amount }, index) => (
          <tr key={`${confirmedDate}-${index}`}>
            <td>
              <time dateTime={confirmedDate}>{dateFormat.format(new Date(confirmedDate))}</time>
            </td>
            <td>Ẩn danh</td>
            <td>{amountFormat.format(amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function CampaignDonationLedger({ demo = false }: { demo?: boolean }) {
  const { cloud, ribbon } = campaign2027Artwork
  const section = useRef<HTMLElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [query, setQuery] = useState({ page: 1, attempt: 0 })
  const [liveLedger, setLedger] = useState<Donation2027Ledger | null>(null)
  const [livePhase, setPhase] = useState<"loading" | "ready" | "error">("loading")
  const ledger = demo ? demoLedgerPage(query.page) : liveLedger
  const phase = demo ? "ready" : livePhase

  useEffect(() => {
    if (demo || !section.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setShouldLoad(true)
      observer.disconnect()
    }, { rootMargin: "320px" })
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [demo])

  useEffect(() => {
    if (demo || !shouldLoad) return
    const controller = new AbortController()
    getDonation2027Ledger(query.page, controller.signal).then(result => {
      if (controller.signal.aborted) return
      setLedger(result)
      setPhase("ready")
    }).catch(() => {
      if (!controller.signal.aborted) setPhase("error")
    })
    return () => controller.abort()
  }, [demo, query, shouldLoad])

  function loadPage(page: number) {
    if (phase === "loading") return
    if (!demo) setPhase("loading")
    setQuery(current => ({ page, attempt: current.attempt + 1 }))
  }

  const currentPage = ledger?.meta.page ?? 1
  const lastPage = Math.min(ledger?.meta.pages ?? 0, lastPageLimit)
  const canGoBack = phase !== "loading" && currentPage > 1
  const canGoNext = phase !== "loading" && currentPage < lastPage

  return (
    <section
      id="sao-ke"
      className="xtn27-ledger"
      aria-labelledby="xtn27-ledger-title"
      data-xtn27-art-stop="compact"
      ref={section}
    >
      <div className="xtn27-shell xtn27-ledger-inner">
        <div className="xtn27-ledger-intro" data-xtn27-reveal>
          <div className="xtn27-ledger-heading">
            {demo && <span className="xtn27-ledger-demo-label">Dữ liệu minh họa</span>}
            <h2 className="xtn27-section-title" id="xtn27-ledger-title">{demo ? "Sao kê mẫu" : "Sao kê ủng hộ"}</h2>
            <p>{demo
              ? "Ngày và số tiền dưới đây là dữ liệu minh họa. Tên người ủng hộ hiển thị ẩn danh."
              : "Sao kê hiển thị các khoản có mã VietQR riêng đã được ban tổ chức xác nhận. Tên người ủng hộ được giữ riêng tư."}</p>
            <a className="xtn27-text-link xtn27-ledger-link" href="#ung-ho">
              Ủng hộ 2027 <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          </div>
          {(cloud || ribbon) && (
            <div className="xtn27-ledger-art" aria-hidden="true">
              {cloud && (
                <div className="xtn27-ledger-cloud">
                  <Image src={cloud} alt="" fill sizes="(max-width: 700px) 53vw, 350px" />
                </div>
              )}
              {ribbon && (
                <div className="xtn27-ledger-ribbon">
                  <Image src={ribbon} alt="" fill sizes="(max-width: 700px) 77vw, 52vw" />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="xtn27-ledger-panel" data-xtn27-reveal="fade">
          {ledger && (
            <dl className="xtn27-ledger-totals">
              <div>
                <dt>{demo ? "Tổng tiền mẫu" : "Tổng đã xác nhận"}</dt>
                <dd>{amountFormat.format(ledger.meta.totalAmount)}</dd>
              </div>
              <div>
                <dt>{demo ? "Số khoản mẫu" : "Số lượt ủng hộ"}</dt>
                <dd>{countFormat.format(ledger.meta.total)}</dd>
              </div>
            </dl>
          )}

          <div aria-busy={phase === "loading"}>
            {ledger && (ledger.data.length > 0
              ? <LedgerTable ledger={ledger} demo={demo} />
              : <p className="xtn27-ledger-message">{ledger.meta.total === 0
                ? "Chưa có khoản ủng hộ qua mã VietQR riêng được xác nhận."
                : "Trang này chưa có khoản ủng hộ."}</p>)}
          </div>

          {lastPage > 1 && (
            <nav className="xtn27-ledger-pages" aria-label="Phân trang sao kê">
              <button
                aria-disabled={!canGoBack}
                onClick={() => { if (canGoBack) loadPage(currentPage - 1) }}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={16} /> Trang trước
              </button>
              <span>Trang {currentPage}/{lastPage}</span>
              <button
                aria-disabled={!canGoNext}
                onClick={() => { if (canGoNext) loadPage(currentPage + 1) }}
                type="button"
              >
                Trang sau <ArrowRight aria-hidden="true" size={16} />
              </button>
            </nav>
          )}

          {phase === "loading" && (
            <p className={ledger ? "sr-only" : "xtn27-ledger-message"} role="status">Đang tải sao kê…</p>
          )}
          {phase === "ready" && lastPage > 1 && (
            <p className="sr-only" role="status">Đã tải trang {currentPage} trên {lastPage}.</p>
          )}
          {phase === "error" && (
            <div className="xtn27-ledger-error">
              <p role="alert">Chưa thể tải sao kê.</p>
              <button type="button" onClick={() => loadPage(query.page)}>Thử tải lại</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
