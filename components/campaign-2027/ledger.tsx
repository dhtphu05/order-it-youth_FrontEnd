"use client"

import { ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Search } from "lucide-react"
import Image from "next/image"
import { type FormEvent, useEffect, useRef, useState } from "react"

import { campaign2027, campaign2027Artwork } from "@/components/campaign-2027/content"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CAMPAIGN_2027_LEDGER_PAGE_SIZE,
  Donation2027ApiError,
  getDonation2027Ledger,
  searchDonation2027Ledger,
  type Donation2027Ledger,
} from "@/lib/api/campaign-2027-donations"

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
const confirmationFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Ho_Chi_Minh",
})
const countFormat = new Intl.NumberFormat("vi-VN")
const lastPageLimit = 10_000

const demoEntries = [
  ["2027-01-16", 200_000],
  ["2027-01-16", 100_000],
  ["2027-01-15", 350_000],
  ["2027-01-15", 50_000],
  ["2027-01-14", 500_000],
  ["2027-01-14", 150_000],
  ["2027-01-13", 75_000],
  ["2027-01-13", 200_000],
  ["2027-01-12", 100_000],
  ["2027-01-12", 300_000],
  ["2027-01-11", 50_000],
  ["2027-01-11", 250_000],
] as const
const demoRows: Donation2027Ledger["data"] = demoEntries.map(([transferDate, amount]) => ({
  transferDate,
  amount,
  confirmedDate: transferDate,
  confirmedAt: `${transferDate}T12:00:00.000Z`,
}))
const demoTotalAmount = demoRows.reduce((total, { amount }) => total + amount, 0)

function demoLedgerPage(page: number): Donation2027Ledger {
  const limit = CAMPAIGN_2027_LEDGER_PAGE_SIZE
  return {
    data: demoRows.slice((page - 1) * limit, page * limit),
    meta: {
      page,
      limit,
      total: demoRows.length,
      pages: Math.ceil(demoRows.length / limit),
      totalAmount: demoTotalAmount,
    },
  }
}

function LedgerTable({ ledger, demo }: { ledger: Donation2027Ledger; demo: boolean }) {
  const offset = (ledger.meta.page - 1) * ledger.meta.limit
  return (
    <table className="xtn27-ledger-table">
      <caption className="sr-only">{demo ? "Danh sách khoản ủng hộ mẫu" : "Các khoản ủng hộ đã xác nhận năm 2027"}</caption>
      <thead>
        <tr>
          <th scope="col">STT</th>
          <th scope="col">Ngày chuyển</th>
          <th scope="col">Người ủng hộ</th>
          <th scope="col">Số tiền</th>
        </tr>
      </thead>
      <tbody key={ledger.meta.page}>
        {ledger.data.map(({ transferDate, confirmedAt, confirmedDate, donorDisplayName, amount }, index) => (
          <tr key={`${confirmedDate}-${index}`}>
            <td>{offset + index + 1}</td>
            <td>
              {transferDate ? (
                <time className="xtn27-ledger-transfer-date" dateTime={transferDate}>{dateFormat.format(new Date(transferDate))}</time>
              ) : <span className="xtn27-ledger-unrecorded">Chưa ghi ngày</span>}
              <small className="xtn27-ledger-confirmation">
                {confirmedAt ? (
                  <>Xác nhận lúc <time dateTime={confirmedAt}>{confirmationFormat.format(new Date(confirmedAt))}</time></>
                ) : (
                  <>Xác nhận <time dateTime={confirmedDate}>{dateFormat.format(new Date(confirmedDate))}</time></>
                )}
              </small>
            </td>
            <td>{donorDisplayName ?? "Ẩn danh"}</td>
            <td>{amountFormat.format(amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function CampaignDonationLedger({ demo = false }: { demo?: boolean }) {
  const { landscape, foliage } = campaign2027Artwork
  const section = useRef<HTMLElement>(null)
  const searchField = useRef<HTMLInputElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [searchInput, setSearchInput] = useState("")
  const [query, setQuery] = useState({ page: 1, search: "", attempt: 0 })
  const [liveLedger, setLedger] = useState<Donation2027Ledger | null>(null)
  const [livePhase, setPhase] = useState<"loading" | "ready" | "error">("loading")
  const [requestError, setRequestError] = useState("")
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
    const request = query.search
      ? searchDonation2027Ledger(query.search, query.page, controller.signal)
      : getDonation2027Ledger(query.page, controller.signal)
    request.then(result => {
      if (controller.signal.aborted) return
      setLedger(result)
      setPhase("ready")
    }).catch(error => {
      if (controller.signal.aborted) return
      const status = error instanceof Donation2027ApiError ? error.status : null
      let message = query.search ? "Chưa thể tra cứu sao kê." : "Chưa thể tải sao kê."
      if (status === 400 && query.search) message = "Vui lòng nhập đầy đủ MSSV hoặc họ và tên đã dùng khi tạo mã VietQR."
      if (status === 429) message = "Bạn đã tra cứu nhiều lần. Hãy đợi một phút rồi thử lại."
      setRequestError(message)
      setPhase("error")
    })
    return () => controller.abort()
  }, [demo, query, shouldLoad])

  function loadPage(page: number, search = query.search) {
    if (search !== query.search) setLedger(null)
    if (!demo) setPhase("loading")
    setQuery(current => ({ page, search, attempt: current.attempt + 1 }))
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const search = searchInput.trim()
    if (!search && !query.search) return
    setShouldLoad(true)
    loadPage(1, search)
  }

  function clearSearch() {
    setSearchInput("")
    loadPage(1, "")
    searchField.current?.focus()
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
      {landscape && (
        <div className="xtn27-ledger-art" aria-hidden="true">
          <Image src={landscape} alt="" fill sizes="(max-width: 700px) 86vw, 59vw" />
        </div>
      )}
      <div className="xtn27-shell xtn27-ledger-inner">
        <div className="xtn27-ledger-intro" data-xtn27-reveal>
          <div className="xtn27-ledger-heading">
            {demo && <span className="xtn27-ledger-demo-label">Dữ liệu minh họa</span>}
            <h2 className="xtn27-section-title" id="xtn27-ledger-title">{demo ? "Sao kê mẫu" : "Sao kê ủng hộ"}</h2>
            <p>{demo
              ? "Ngày và số tiền dưới đây là dữ liệu minh họa. Tên người ủng hộ hiển thị ẩn danh."
              : "Sao kê hiển thị các khoản có mã VietQR riêng đã được ban tổ chức xác nhận. Họ và tên đệm của người ủng hộ được che bằng dấu sao."}</p>
            <p className="xtn27-ledger-note">
              <Clock3 aria-hidden="true" size={16} />
              <span>Chúng mình bắt đầu đối soát và xác nhận giao dịch lúc <strong>19:00 hằng ngày</strong>.</span>
            </p>
            <a className="xtn27-text-link xtn27-ledger-link" href="#ung-ho">
              Ủng hộ 2027 <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          </div>
        </div>

        <div className="xtn27-ledger-panel" data-xtn27-reveal="fade">
          {!demo && (
            <form id="tra-cuu-ung-ho" role="search" aria-label="Tra cứu sao kê ủng hộ" tabIndex={-1} className="xtn27-ledger-search" onSubmit={submitSearch}>
              <Label htmlFor="xtn27-ledger-search-input">MSSV hoặc họ và tên</Label>
              <div className="xtn27-ledger-search-controls">
                <Input
                  id="xtn27-ledger-search-input"
                  ref={searchField}
                  type="search"
                  value={searchInput}
                  onChange={event => setSearchInput(event.target.value)}
                  maxLength={120}
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  aria-describedby="xtn27-ledger-search-help"
                />
                <Button type="submit" disabled={!searchInput.trim() && !query.search}>
                  <Search aria-hidden="true" /> Tìm kiếm
                </Button>
              </div>
              <div className="xtn27-ledger-search-help">
                <p id="xtn27-ledger-search-help">Nhập đầy đủ MSSV hoặc họ tên đã dùng khi tạo mã VietQR.</p>
                {query.search && <button type="button" onClick={clearSearch}>Xóa tìm kiếm</button>}
              </div>
            </form>
          )}
          {ledger && (
            <dl className="xtn27-ledger-totals">
              <div>
                <dt>{demo ? "Tổng tiền mẫu" : query.search ? "Tổng tiền theo kết quả" : "Tổng đã xác nhận"}</dt>
                <dd>{amountFormat.format(ledger.meta.totalAmount)}</dd>
              </div>
              <div>
                <dt>{demo ? "Số khoản mẫu" : query.search ? "Số kết quả" : "Số lượt ủng hộ"}</dt>
                <dd>{countFormat.format(ledger.meta.total)}</dd>
              </div>
            </dl>
          )}

          <div aria-busy={phase === "loading"}>
            {ledger && (ledger.data.length > 0
              ? <LedgerTable ledger={ledger} demo={demo} />
              : <p className="xtn27-ledger-message">{ledger.meta.total > 0
                ? "Trang này chưa có khoản ủng hộ."
                : query.search ? "Không tìm thấy khoản ủng hộ đã xác nhận phù hợp."
                  : "Chưa có khoản ủng hộ qua mã VietQR riêng được xác nhận."}</p>)}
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
          {phase === "ready" && query.search && ledger && (
            <p className="sr-only" role="status">Tìm thấy {countFormat.format(ledger.meta.total)} khoản ủng hộ đã xác nhận.</p>
          )}
          {phase === "error" && (
            <div className="xtn27-ledger-error">
              <p role="alert">{requestError}</p>
              <button type="button" onClick={() => loadPage(query.page)}>Thử tải lại</button>
            </div>
          )}
        </div>
        <footer className="xtn27-ledger-thanks" data-xtn27-reveal>
          <h3>Cảm ơn quý vị và các bạn đã đồng hành</h3>
          <p>
            Sự góp sức của quý thầy cô, quý nhà hảo tâm, các anh chị cựu sinh viên và các bạn sinh viên giúp chúng em
            chuẩn bị quà Tết và tổ chức các hoạt động cho bà con, các em nhỏ ở Nam Trà My.
          </p>
          <p className="xtn27-ledger-signoff">{campaign2027.organizer}</p>
          {foliage && (
            <div className="xtn27-ledger-thanks-art" aria-hidden="true">
              <Image src={foliage} alt="" fill sizes="(max-width: 700px) 5rem, 11rem" />
            </div>
          )}
        </footer>
      </div>
    </section>
  )
}
