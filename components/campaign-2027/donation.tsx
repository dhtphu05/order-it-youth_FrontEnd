"use client"

import Image from "next/image"
import { ArrowRight, ArrowUpRight, ChevronDown, CircleCheck, Clipboard, Copy, Download, GraduationCap, QrCode, RefreshCw } from "lucide-react"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { campaign2027Artwork } from "./content"
import {
  createDonation2027,
  Donation2027ApiError,
  getDonation2027Config,
  getDonation2027Status,
  MAX_DONATION_AMOUNT,
  parseDonation2027Reference,
  STUDENT_ID_PATTERN,
  type Donation2027Config,
  type Donation2027Payload,
  type Donation2027Receipt,
  type Donation2027Reference,
  type Donation2027Status,
} from "@/lib/api/campaign-2027-donations"

import "./donation.css"

const formatMoney = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
}).format

const formatAmount = new Intl.NumberFormat("vi-VN", { useGrouping: "always" }).format
const suggestedAmounts = [30_000, 50_000, 100_000, 150_000, 200_000]
const directTransfer = {
  qr: "/media/campaign-2027/donation/vietqr-ung-ho.png",
  bank: "Techcombank",
  account: "19076692289010",
  recipient: "TRAN HUU DAT",
  memo: "UngHoXTN2027",
}
const studentCreditTiers = [
  ["Từ 20.000 đến dưới 40.000", 3],
  ["Từ 40.000 đến dưới 60.000", 5],
  ["Từ 60.000 đến dưới 100.000", 7],
  ["Từ 100.000 đến dưới 120.000", 8],
  ["Từ 120.000", 10],
] as const

function parseAmount(input: string) {
  const value = input.trim()
  if (!/^(?:\d+|\d{1,3}(?:[. \u00a0\u202f]\d{3})+)$/.test(value)) return NaN
  return Number(value.replace(/[.\s]/g, ""))
}

function errorMessage(error: unknown, operation: "create" | "status") {
  const apiError = error instanceof Donation2027ApiError ? error : null
  const status = apiError?.status
  if (status === 429) return "Bạn đã gửi nhiều yêu cầu. Vui lòng đợi một lát rồi thử lại."
  if (status === 404 && operation === "status") return "Không tìm thấy khoản ủng hộ. Hãy kiểm tra mã tra cứu riêng."
  if (status === 409 && operation === "create") return "Thông tin không khớp với yêu cầu trước đó. Hãy kiểm tra lại thông tin và thử lại."
  if (status === 400 && operation === "create" && apiError?.code === "CAMPAIGN_2027_TRANSFER_CONTENT_INVALID") {
    return "Hãy nhập họ tên và lớp có chữ hoặc số. Nếu nội dung chuyển khoản dài hơn 95 ký tự, hãy dùng mã lớp ngắn hơn hoặc viết gọn họ tên."
  }
  return operation === "create"
    ? "Chưa thể tạo mã VietQR. Bạn có thể thử lại với cùng thông tin."
    : "Chưa thể kiểm tra trạng thái. Vui lòng thử lại."
}

type FieldName = "amount" | "fullName" | "studentId" | "studentClass"
type FieldErrors = Partial<Record<FieldName, string>>

function DonationForm({ minAmount, onReceipt }: {
  minAmount: number
  onReceipt: (receipt: Donation2027Receipt) => void
}) {
  const [donorType, setDonorType] = useState<Donation2027Payload["donorType"]>("student")
  const [amountInput, setAmountInput] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [requestError, setRequestError] = useState("")
  const [busy, setBusy] = useState(false)
  const amount = parseAmount(amountInput)
  const submission = useRef(false)
  // Keep the same key for a retry even if the first response timed out after writing the record.
  const attemptKeys = useRef(new Map<string, string>())

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submission.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    const fullName = String(data.get("fullName") ?? "").trim()
    const studentId = String(data.get("studentId") ?? "").trim()
    const studentClass = String(data.get("studentClass") ?? "").trim()
    const nextErrors: FieldErrors = {}

    if (!Number.isSafeInteger(amount) || amount < minAmount || amount > MAX_DONATION_AMOUNT) {
      nextErrors.amount = `Nhập số tiền nguyên từ ${formatMoney(minAmount)} đến ${formatMoney(MAX_DONATION_AMOUNT)}.`
    }
    if (donorType === "student") {
      if (fullName.length < 2 || fullName.length > 120) nextErrors.fullName = "Nhập họ tên từ 2 đến 120 ký tự."
      if (!STUDENT_ID_PATTERN.test(studentId)) nextErrors.studentId = "Nhập MSSV hợp lệ, từ 3 đến 20 ký tự."
      if (studentClass.length < 2 || studentClass.length > 60) nextErrors.studentClass = "Nhập tên lớp từ 2 đến 60 ký tự."
    } else if (fullName.length > 120) {
      nextErrors.fullName = "Nhập họ tên tối đa 120 ký tự."
    }

    setErrors(nextErrors)
    setRequestError("")
    const invalidField = Object.keys(nextErrors)[0]
    if (invalidField) {
      const input = form.elements.namedItem(invalidField)
      if (input instanceof HTMLElement) input.focus()
      return
    }

    const payload: Donation2027Payload = donorType === "student"
      ? { donorType, amount, fullName, studentId, studentClass }
      : { donorType, amount, ...(fullName ? { fullName } : {}) }
    const fingerprint = JSON.stringify(payload)
    submission.current = true
    setBusy(true)

    try {
      const key = attemptKeys.current.get(fingerprint) ?? crypto.randomUUID()
      attemptKeys.current.set(fingerprint, key)
      const receipt = await createDonation2027(payload, key)
      onReceipt(receipt)
    } catch (error) {
      if (
        error instanceof Donation2027ApiError &&
        error.status === 409 &&
        error.code === "CAMPAIGN_2027_DONATION_REMOVED"
      ) {
        attemptKeys.current.delete(fingerprint)
        setRequestError("Khoản ủng hộ trước đó đã được xóa. Hãy bấm Tạo mã VietQR để tạo biên nhận mới.")
        return
      }
      setRequestError(errorMessage(error, "create"))
    } finally {
      submission.current = false
      setBusy(false)
    }
  }

  return (
    <form className="xtn27-donation-form" aria-label="Tạo khoản ủng hộ 2027" noValidate onSubmit={submit} aria-busy={busy}>
      <fieldset className="xtn27-donation-choice" disabled={busy}>
        <legend>Bạn ủng hộ với tư cách</legend>
        <div>
          <label>
            <input type="radio" name="donorType" value="student" checked={donorType === "student"} onChange={() => { setDonorType("student"); setErrors({}) }} />
            Sinh viên
          </label>
          <label>
            <input type="radio" name="donorType" value="guest" checked={donorType === "guest"} onChange={() => { setDonorType("guest"); setErrors({}) }} />
            Khách ủng hộ
          </label>
        </div>
      </fieldset>

      <div className="xtn27-donation-field">
        <Label htmlFor="xtn27-amount">Số tiền ủng hộ</Label>
        <div className="xtn27-donation-presets" role="group" aria-label="Mức ủng hộ gợi ý">
          {suggestedAmounts.filter(value => value >= minAmount).map(value => (
            <Button key={value} type="button" variant="outline" aria-pressed={amount === value} disabled={busy} onClick={() => { setAmountInput(formatAmount(value)); setErrors(current => ({ ...current, amount: undefined })) }}>
              {formatMoney(value)}
            </Button>
          ))}
        </div>
        <div className="xtn27-donation-amount">
          <Input
            id="xtn27-amount"
            name="amount"
            inputMode="numeric"
            placeholder="Nhập số tiền"
            value={amountInput}
            onChange={event => setAmountInput(event.target.value)}
            onBlur={() => { if (Number.isSafeInteger(amount)) setAmountInput(formatAmount(amount)) }}
            maxLength={13}
            required
            disabled={busy}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? "xtn27-amount-error" : "xtn27-amount-hint"}
          />
          <span aria-hidden="true">VNĐ</span>
        </div>
        {errors.amount
          ? <span id="xtn27-amount-error" className="xtn27-donation-error" role="alert">{errors.amount}</span>
          : <span id="xtn27-amount-hint" className="xtn27-donation-note">Tối thiểu {formatMoney(minAmount)}</span>}
      </div>

      <DonationField name="fullName" label={donorType === "student" ? "Họ và tên" : "Họ và tên (không bắt buộc)"} error={errors.fullName} required={donorType === "student"} maxLength={120} disabled={busy} />
      {donorType === "student" && (
        <>
          <div className="xtn27-donation-student">
            <DonationField name="studentId" label="Mã số sinh viên" error={errors.studentId} required maxLength={20} disabled={busy} />
            <DonationField name="studentClass" label="Lớp" error={errors.studentClass} required maxLength={60} disabled={busy} />
          </div>
          <p className="xtn27-donation-note">Vui lòng điền đúng họ tên, mã số sinh viên và lớp để Liên chi Đoàn đối chiếu khi lập danh sách chứng nhận.</p>
          <details className="xtn27-donation-lookup">
            <summary>Mốc quy đổi điểm PVCĐ</summary>
            <p className="xtn27-donation-note">Mức đóng góp là tự nguyện. Điểm phục vụ cộng đồng do Đoàn trường thẩm định và công nhận.</p>
            <table className="xtn27-donation-credits" aria-label="Mốc quy đổi điểm PVCĐ">
              <thead><tr><th scope="col">Mức đóng góp (VNĐ)</th><th scope="col">Điểm PVCĐ</th></tr></thead>
              <tbody>
                {studentCreditTiers.map(([range, points]) => (
                  <tr key={points}><td>{range}</td><td>{points} điểm</td></tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}

      {requestError && <p className="xtn27-donation-error" role="alert">{requestError}</p>}
      <Button type="submit" disabled={busy} className="xtn27-donation-primary">
        <QrCode aria-hidden="true" />
        {busy ? "Đang tạo mã VietQR…" : "Tạo mã VietQR"}
      </Button>
    </form>
  )
}

function DonationField({ name, label, error, required, maxLength, disabled }: {
  name: FieldName
  label: string
  error?: string
  required: boolean
  maxLength: number
  disabled: boolean
}) {
  const id = `xtn27-${name}`
  return (
    <div className="xtn27-donation-field">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={name} required={required} maxLength={maxLength} disabled={disabled} autoComplete={name === "fullName" ? "name" : "off"} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <span id={`${id}-error`} className="xtn27-donation-error" role="alert">{error}</span>}
    </div>
  )
}

function PaymentStatus({ payment }: { payment: Donation2027Status }) {
  const confirmed = payment.status === "CONFIRMED"
  return (
    <div className="xtn27-donation-status" data-confirmed={confirmed} role="status">
      {confirmed && <CircleCheck size={18} aria-hidden="true" />}
      {confirmed ? "Đã xác nhận" : "Chờ ban tổ chức xác nhận"}
    </div>
  )
}

function ReceiptView({ receipt, onNewDonation }: { receipt: Donation2027Receipt; onNewDonation: () => void }) {
  const [payment, setPayment] = useState<Donation2027Status>(receipt)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [copyMessage, setCopyMessage] = useState("")
  const [imageFailed, setImageFailed] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const confirmed = payment.status === "CONFIRMED"
  const lookupCode = `${receipt.id}.${receipt.statusToken}`
  const transferContent = payment.transferContent ?? receipt.transferContent ?? payment.transferCode

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  async function refreshStatus() {
    setBusy(true)
    setError("")
    try {
      setPayment(await getDonation2027Status(receipt))
    } catch (error) {
      setError(errorMessage(error, "status"))
    } finally {
      setBusy(false)
    }
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopyMessage(`Đã sao chép ${label}.`)
    } catch {
      setCopyMessage("Bạn có thể chọn và sao chép mã thủ công.")
    }
  }

  return (
    <div className="xtn27-donation-receipt">
      <h3 ref={headingRef} tabIndex={-1}>{confirmed ? "Cảm ơn bạn đã góp nắng!" : "Chuyển khoản qua VietQR"}</h3>
      <PaymentStatus payment={payment} />
      {!confirmed && (
        <div className="xtn27-donation-payment">
          {!imageFailed && <Image width={235} height={235} src={receipt.qrUrl} alt="Mã VietQR ủng hộ Dệt Nắng Miền Quế" unoptimized referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />}
          {imageFailed && <p className="xtn27-donation-note" role="alert">Ảnh VietQR chưa tải được. Bạn có thể dùng thông tin chuyển khoản bên cạnh.</p>}
          <dl>
            <div><dt>Ngân hàng</dt><dd>{receipt.recipient.bankName}</dd></div>
            <div><dt>Tài khoản</dt><dd>{receipt.recipient.accountNumber}</dd></div>
            <div><dt>Chủ tài khoản</dt><dd>{receipt.recipient.accountName}</dd></div>
          </dl>
        </div>
      )}
      <dl className="xtn27-donation-transfer">
        <div><dt>Số tiền</dt><dd>{formatMoney(payment.amount)}</dd></div>
        <div><dt>Nội dung chuyển khoản</dt><dd>{transferContent}</dd></div>
      </dl>
      {!confirmed && <p className="xtn27-donation-note">Khi chuyển khoản, vui lòng kiểm tra tên người nhận và giữ nguyên số tiền, nội dung chuyển khoản để chúng em đối soát.</p>}
      <div className="xtn27-donation-actions">
        {!confirmed && (
          <>
            <Button type="button" variant="outline" onClick={() => copy(transferContent, "nội dung chuyển khoản")}><Clipboard aria-hidden="true" />Sao chép nội dung</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={refreshStatus}><RefreshCw aria-hidden="true" />{busy ? "Đang kiểm tra…" : "Kiểm tra trạng thái"}</Button>
          </>
        )}
        {confirmed && <Button type="button" variant="outline" onClick={onNewDonation}>Tạo khoản ủng hộ mới</Button>}
      </div>
      {error && <p className="xtn27-donation-error" role="alert">{error}</p>}
      <details className="xtn27-donation-lookup">
        <summary>Lưu mã tra cứu riêng</summary>
        <p className="xtn27-donation-note">Lưu mã này trước khi rời trang. Sau khi chuyển khoản, bạn có thể dùng mã tại mục Tra cứu khoản ủng hộ đã tạo. Hãy giữ mã cho riêng bạn.</p>
        <Label htmlFor="xtn27-receipt-code">Mã tra cứu riêng</Label>
        <Input id="xtn27-receipt-code" value={lookupCode} readOnly onFocus={event => event.target.select()} />
        <Button type="button" variant="outline" onClick={() => copy(lookupCode, "mã tra cứu")}><Clipboard aria-hidden="true" />Sao chép mã tra cứu</Button>
      </details>
      <span role="status" className="xtn27-donation-note">{copyMessage}</span>
    </div>
  )
}

function DonationLookup() {
  const [code, setCode] = useState("")
  const [reference, setReference] = useState<Donation2027Reference | null>(null)
  const [payment, setPayment] = useState<Donation2027Status | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError("")
    const nextReference = parseDonation2027Reference(code)
    if (!nextReference) {
      setPayment(null)
      setError("Nhập đầy đủ mã tra cứu riêng bạn đã lưu.")
      return
    }
    if (reference?.id !== nextReference.id || reference.statusToken !== nextReference.statusToken) setPayment(null)
    setReference(nextReference)
    setBusy(true)
    try {
      setPayment(await getDonation2027Status(nextReference))
    } catch (error) {
      setError(errorMessage(error, "status"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <details className="xtn27-donation-lookup">
      <summary>Tra cứu khoản ủng hộ đã tạo</summary>
      <form aria-label="Tra cứu ủng hộ 2027" onSubmit={lookup} className="xtn27-donation-field">
        <Label htmlFor="xtn27-status-code">Nhập mã tra cứu riêng</Label>
        <Input id="xtn27-status-code" value={code} onChange={event => setCode(event.target.value)} maxLength={100} autoComplete="off" spellCheck={false} disabled={busy} />
        <Button type="submit" variant="outline" disabled={busy}>{busy ? "Đang tra cứu…" : "Tra cứu trạng thái"}</Button>
      </form>
      {error && <p className="xtn27-donation-error" role="alert">{error}</p>}
      {payment && (
        <div>
          <PaymentStatus payment={payment} />
          <dl className="xtn27-donation-transfer">
            <div><dt>Số tiền</dt><dd>{formatMoney(payment.amount)}</dd></div>
            <div><dt>Nội dung chuyển khoản</dt><dd>{payment.transferContent ?? payment.transferCode}</dd></div>
          </dl>
        </div>
      )}
    </details>
  )
}

type Availability =
  | { phase: "loading" | "error" }
  | { phase: "ready"; config: Donation2027Config }

function DirectDonation({ onOpenStudent }: { onOpenStudent: () => void }) {
  const [copyMessage, setCopyMessage] = useState("")

  async function copyTransfer(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopyMessage(`Đã sao chép ${label}.`)
    } catch {
      setCopyMessage("Bạn có thể chọn và sao chép thông tin chuyển khoản ngay trên trang.")
    }
  }

  return (
    <section className="xtn27-direct-donation" aria-labelledby="xtn27-direct-heading">
      {campaign2027Artwork.ribbon && (
        <div className="xtn27-direct-art" aria-hidden="true">
          <Image src={campaign2027Artwork.ribbon} alt="" fill sizes="(max-width: 760px) 45vw, 34rem" />
        </div>
      )}
      <div className="xtn27-direct-heading">
        <h3 id="xtn27-direct-heading">Ủng hộ qua VietQR</h3>
        <p>Quý vị có thể gửi ủng hộ tùy tâm qua mã VietQR này. Chúng em trân trọng cảm ơn quý vị đã góp sức chuẩn bị quà Tết và các hoạt động tại Nam Trà My.</p>
        <div className="xtn27-direct-student">
          <p>Sinh viên tham gia chương trình Tình nguyện viên online vui lòng tạo mã riêng trước khi chuyển khoản.</p>
          <a className="xtn27-text-link" href="#tinh-nguyen-vien-online" onClick={onOpenStudent}>
            Tạo mã riêng cho sinh viên <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="xtn27-donation-payment xtn27-direct-payment">
        <div className="xtn27-direct-qr">
          <Image src={directTransfer.qr} alt="Mã VietQR ủng hộ trực tiếp" width={525} height={525} unoptimized />
          <a className="xtn27-text-link" href={directTransfer.qr} download>
            Tải mã QR <Download size={16} aria-hidden="true" />
          </a>
        </div>
        <div>
          <dl className="xtn27-direct-details">
            <div><dt>Ngân hàng</dt><dd>{directTransfer.bank}</dd></div>
            <div><dt>Chủ tài khoản</dt><dd>{directTransfer.recipient}</dd></div>
            <div>
              <dt>Số tài khoản</dt>
              <dd>{directTransfer.account}
                <button type="button" aria-label="Sao chép số tài khoản" onClick={() => copyTransfer(directTransfer.account, "số tài khoản")}>
                  <Copy size={18} aria-hidden="true" />
                </button>
              </dd>
            </div>
            <div>
              <dt>Nội dung chuyển khoản</dt>
              <dd>{directTransfer.memo}
                <button type="button" aria-label="Sao chép nội dung ủng hộ trực tiếp" onClick={() => copyTransfer(directTransfer.memo, "nội dung chuyển khoản")}>
                  <Copy size={18} aria-hidden="true" />
                </button>
              </dd>
            </div>
          </dl>
          <p className="xtn27-donation-note" role="status">{copyMessage}</p>
        </div>
      </div>
      <p className="xtn27-donation-note xtn27-direct-followup">Vui lòng kiểm tra tên người nhận trước khi chuyển khoản.</p>
    </section>
  )
}

export default function Donation2027({ letter }: { letter: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const studentSection = useRef<HTMLDetailsElement>(null)
  const sectionInView = useInView(section, { margin: "0px 0px -120px 0px" })
  const reducedMotion = useReducedMotion()
  const [availability, setAvailability] = useState<Availability>({ phase: "loading" })
  const [attempt, setAttempt] = useState(0)
  const [receipt, setReceipt] = useState<Donation2027Receipt | null>(null)

  useEffect(() => {
    const landing = section.current?.closest("[data-xtn27-motion-root]")
    if (!landing || !sectionInView) return
    landing.setAttribute("data-xtn27-donation-in-view", "")
    return () => landing.removeAttribute("data-xtn27-donation-in-view")
  }, [sectionInView])

  useEffect(() => {
    const controller = new AbortController()
    getDonation2027Config(controller.signal).then(config => {
      if (!controller.signal.aborted) setAvailability({ phase: "ready", config })
    }).catch(() => {
      if (!controller.signal.aborted) setAvailability({ phase: "error" })
    })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    const target = studentSection.current
    if (!target || window.location.hash !== "#tinh-nguyen-vien-online") return
    target.open = true
    target.querySelector("summary")?.scrollIntoView()
  }, [availability])

  function openStudentDonation() {
    if (studentSection.current) studentSection.current.open = true
  }

  return (
    <section ref={section} id="ung-ho" className="xtn27-donation xtn27-donation--feature" aria-labelledby="xtn27-donation-title" tabIndex={-1} data-xtn27-art-stop>
      <div className="xtn27-donation-inner">
        {letter}

        <div className="xtn27-donation-card xtn27-donation-panel" id="chuyen-khoan-2027" tabIndex={-1}>
          {availability.phase === "loading" && <p className="xtn27-donation-note" role="status">Đang kiểm tra kênh VietQR 2027…</p>}
          {availability.phase === "error" && (
            <div className="xtn27-donation-closed">
              <p role="alert">Chưa thể kết nối kênh VietQR 2027.</p>
              <Button type="button" variant="outline" onClick={() => { setAvailability({ phase: "loading" }); setAttempt(current => current + 1) }}>Thử lại<ArrowUpRight aria-hidden="true" /></Button>
            </div>
          )}
          {availability.phase === "ready" && (availability.config.enabled ? (
            <>
              <DirectDonation onOpenStudent={openStudentDonation} />
              <details ref={studentSection} className="xtn27-donation-online">
                <summary id="tinh-nguyen-vien-online">
                  <GraduationCap size={22} aria-hidden="true" />
                  <span>Tình nguyện viên online</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <div className="xtn27-donation-online-body">
                  <div className="xtn27-student-intro">
                    <h3>Ghi nhận cho sinh viên</h3>
                    <p>
                      Để được ghi nhận khi Liên chi Đoàn lập danh sách cấp <strong>giấy chứng nhận Tình nguyện viên online</strong>,
                      bạn cần chuyển khoản qua mã VietQR riêng được tạo tại đây. Chương trình dành cho sinh viên hệ chính quy
                      của Trường Đại học Bách khoa, Đại học Đà Nẵng.
                    </p>
                    <ol className="xtn27-student-steps">
                      <li>Chọn <strong>Sinh viên</strong>, điền họ tên, mã số sinh viên, lớp và số tiền ủng hộ rồi chọn <strong>Tạo mã VietQR</strong>.</li>
                      <li>Dùng ứng dụng ngân hàng quét mã vừa tạo. Kiểm tra tên người nhận và giữ nguyên số tiền, nội dung chuyển khoản.</li>
                      <li>Lưu mã tra cứu riêng. Dùng mã này tại mục <strong>Tra cứu khoản ủng hộ đã tạo</strong> để kiểm tra trạng thái.</li>
                    </ol>
                    <p>
                      Chúng em đối soát giao dịch vào <strong>19:00 hằng ngày</strong>. Khi thông tin chuyển khoản khớp,
                      khoản ủng hộ sẽ được xác nhận và xuất hiện trên <a className="xtn27-text-link" href="#sao-ke">sao kê</a>.
                    </p>
                  </div>
                  <AnimatePresence initial={false} mode="wait">
                    <motion.div
                      key={receipt ? "receipt" : "entry"}
                      className="xtn27-donation-stage"
                      initial={reducedMotion ? false : { opacity: .65, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: .65, y: -4 }}
                      transition={{ duration: reducedMotion ? 0 : .18, ease: [.22, 1, .36, 1] }}
                    >
                      {receipt
                        ? <ReceiptView receipt={receipt} onNewDonation={() => setReceipt(null)} />
                        : <DonationForm minAmount={availability.config.minAmount} onReceipt={setReceipt} />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </details>
            </>
          ) : (
            <div className="xtn27-donation-closed">
              <h3>Kênh ủng hộ 2027 chưa mở</h3>
              <p className="xtn27-donation-note">Ban tổ chức sẽ mở VietQR sau khi xác minh thông tin nhận ủng hộ.</p>
            </div>
          ))}
          <DonationLookup />
        </div>
      </div>
    </section>
  )
}
