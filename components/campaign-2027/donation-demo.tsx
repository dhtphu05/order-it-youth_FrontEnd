"use client"

import Image from "next/image"
import { ArrowUpRight, CircleCheck, Heart, QrCode } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import "./donation.css"
import "./donation-demo.css"

const suggestedAmounts = [50_000, 100_000, 200_000]
const formatMoney = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
}).format

export default function CampaignDonationDemo() {
  const [amountInput, setAmountInput] = useState("100000")
  const [confirmed, setConfirmed] = useState(false)
  const amount = Number(amountInput)
  const isValidAmount = /^\d+$/.test(amountInput) && amount >= 5_000 && amount <= 2_147_483_647

  function updateAmount(value: string) {
    setAmountInput(value)
    setConfirmed(false)
  }

  return (
    <section id="ung-ho" className="xtn27-donation" aria-labelledby="xtn27-donation-title" tabIndex={-1} data-xtn27-art-stop>
      <div className="xtn27-donation-inner">
        <div className="xtn27-donation-intro" data-xtn27-reveal>
          <Heart size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="xtn27-donation-demo-tag">Bản minh họa</p>
          <h2 id="xtn27-donation-title">Gửi chút nắng về Nam Trà My</h2>
          <p>Chọn một mức ủng hộ để xem trước cách hiển thị VietQR và trạng thái xác nhận. Toàn bộ thao tác chỉ diễn ra trên bản xem thử.</p>
          <a className="xtn27-text-link" href="#sao-ke">Xem sao kê mẫu <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>

        <div className="xtn27-donation-card xtn27-donation-demo-card" data-xtn27-reveal>
          <div className="xtn27-donation-demo-heading">
            <h3>VietQR minh họa</h3>
            <p className="xtn27-donation-demo-tag"><QrCode size={15} aria-hidden="true" /> Không chuyển tiền</p>
          </div>

          <div className="xtn27-donation-field">
            <div className="xtn27-donation-presets" role="group" aria-label="Mức ủng hộ mẫu">
              {suggestedAmounts.map(value => (
                <Button key={value} type="button" variant="outline" aria-pressed={amount === value} onClick={() => updateAmount(String(value))}>
                  {formatMoney(value)}
                </Button>
              ))}
            </div>
            <Label htmlFor="xtn27-demo-amount">Số tiền mẫu (VNĐ)</Label>
            <Input
              id="xtn27-demo-amount"
              inputMode="numeric"
              maxLength={10}
              value={amountInput}
              onChange={event => updateAmount(event.target.value)}
              aria-invalid={amountInput.length > 0 && !isValidAmount}
              aria-describedby={isValidAmount ? undefined : "xtn27-demo-amount-note"}
            />
            {!isValidAmount && (
              <p id="xtn27-demo-amount-note" className="xtn27-donation-error">
                Nhập số tiền nguyên từ {formatMoney(5_000)} đến {formatMoney(2_147_483_647)}.
              </p>
            )}
          </div>

          <div className="xtn27-donation-payment">
            <figure className="xtn27-donation-demo-qr">
              <Image
                src="/media/campaign-2027/demo/vietqr-mau.png"
                alt="Mã QR mẫu chứa thông báo minh họa"
                width={390}
                height={390}
                unoptimized
              />
              <figcaption>QR mẫu</figcaption>
            </figure>
            <dl className="xtn27-donation-transfer">
              <div>
                <dt>Chiến dịch</dt>
                <dd>Dệt Nắng Miền Quế</dd>
              </div>
              <div>
                <dt>Số tiền hiển thị</dt>
                <dd>{isValidAmount ? formatMoney(amount) : "—"}</dd>
              </div>
              <div>
                <dt>Nội dung mẫu</dt>
                <dd>DEMO-XTN2027</dd>
              </div>
            </dl>
          </div>

          <p className="xtn27-donation-status" data-confirmed={confirmed} role="status">
            {confirmed && <CircleCheck size={16} aria-hidden="true" />}
            {confirmed ? "Đã xác nhận mô phỏng" : "Chờ xác nhận mẫu"}
          </p>
          <Button
            type="button"
            className="xtn27-donation-primary"
            disabled={!isValidAmount}
            onClick={() => setConfirmed(current => !current)}
          >
            {confirmed ? "Đặt lại bản mô phỏng" : "Mô phỏng đã chuyển khoản"}
          </Button>
        </div>
      </div>
    </section>
  )
}
