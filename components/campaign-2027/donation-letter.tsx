import { ArrowDown, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import { campaign2027, campaign2027Artwork } from "./content"
import "./donation-letter.css"

export default function CampaignDonationLetter() {
  const { landscape, foliage } = campaign2027Artwork

  return (
    <article className="xtn27-donation-intro xtn27-letter">
      <header className="xtn27-letter-heading">
        <Image src={campaign2027.campaignMark} alt={`Logo ${campaign2027.name}`} width={64} height={64} />
        <div>
          <p>Thư ngỏ từ Liên chi Đoàn</p>
          <h2 className="xtn27-letter-title" id="xtn27-donation-title">Gửi chút nắng về Nam Trà My</h2>
        </div>
      </header>
      <div className="xtn27-letter-message">
        <p className="xtn27-letter-greeting">Kính gửi quý thầy cô, quý nhà hảo tâm, các anh chị cựu sinh viên và các bạn sinh viên,</p>
        <p>
          Trong hai ngày <strong>{campaign2027.schedule.dateLabel}</strong>, {campaign2027.organizer} sẽ tổ chức
          chiến dịch Xuân Tình Nguyện 2027 <strong>“{campaign2027.name}”</strong> tại
          {" "}<strong>{campaign2027.schedule.location}</strong>. Chúng em mong được đến thăm bà con, trao quà Tết
          cho các em nhỏ và cùng địa phương thực hiện các hoạt động cộng đồng.
        </p>
        <p>
          Để chuẩn bị cho chuyến đi, chúng em mở gian hàng gây quỹ với các món bánh và quà lưu niệm.
          Chúng em kính mời quý vị và các bạn ghé gian hàng hoặc gửi ủng hộ tùy tâm. Mỗi phần đóng góp
          sẽ giúp chúng em chuẩn bị thêm quà Tết và vật tư cho các hoạt động tại địa phương.
        </p>
        <p>
          Chúng em chân thành cảm ơn quý vị và các bạn đã tin tưởng và đồng hành cùng chiến dịch.
        </p>
      </div>
      <footer className="xtn27-letter-footer">
        <div className="xtn27-letter-closing">
          <p className="xtn27-letter-signoff">
            Trân trọng,<br />
            <strong>{campaign2027.organizer}</strong><br />
            {campaign2027.university}
          </p>
          <div className="xtn27-letter-actions">
            <a className="xtn27-letter-cta" href="#chuyen-khoan-2027">
              Ủng hộ chuyến đi <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a className="xtn27-text-link" href="#gian-hang">
              Ghé gian hàng <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="xtn27-text-link" href="#sao-ke">
              Xem sao kê 2027 <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        {landscape && (
          <div className="xtn27-letter-art" aria-hidden="true">
            <Image className="xtn27-letter-landscape" src={landscape} alt="" fill sizes="(max-width: 700px) 88vw, 40vw" />
            {foliage && (
              <div className="xtn27-letter-foliage">
                <Image src={foliage} alt="" fill sizes="(max-width: 700px) 20vw, 175px" />
              </div>
            )}
          </div>
        )}
      </footer>
    </article>
  )
}
