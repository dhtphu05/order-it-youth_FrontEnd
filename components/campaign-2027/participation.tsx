import Image from "next/image"
import { ArrowUpRight, Minus, Plus } from "lucide-react"
import { campaign2027, campaign2027Artwork } from "./content"
import { campaign2027Demo, campaign2027DonationsVisible } from "./demo-config"

const { dateLabel, location } = campaign2027.schedule

const route = [
  {
    phase: "Trước chuyến đi",
    title: "Chuẩn bị cùng nhau",
    description: "Khảo sát nhu cầu cùng địa phương, lên phương án công trình và chuẩn bị những phần quà Tết.",
  },
  {
    phase: "Trong chuyến đi",
    title: "Cùng bản đón xuân",
    description: "Thực hiện công trình, ghé thăm các gia đình và dành thời gian vui chơi, giao lưu cùng bà con và các em.",
  },
  {
    phase: "Sau chuyến đi",
    title: "Gửi lại câu chuyện",
    description: "Tổng kết kết quả, lưu lại hình ảnh và gửi lời cảm ơn đến mọi người đã góp sức.",
  },
] as const

const questions = [
  {
    question: "Chiến dịch 2027 diễn ra khi nào và ở đâu?",
    answer: `Chiến dịch diễn ra ngày ${dateLabel} tại ${location}.`,
  },
  {
    question: "Mình có thể ủng hộ theo cách nào?",
    answer: !campaign2027DonationsVisible
      ? "Bạn có thể chọn sản phẩm ở gian hàng gây quỹ và đặt đơn qua biểu mẫu của chiến dịch."
      : campaign2027Demo
        ? "Mục Ủng hộ 2027 có mã VietQR mẫu để xem trước cách hiển thị."
        : "Quý vị có thể gửi ủng hộ tùy tâm qua mã VietQR tại mục Ủng hộ 2027. Sinh viên cần ghi nhận để làm giấy chứng nhận Tình nguyện viên online hãy tạo mã VietQR riêng và chuyển khoản qua mã đó.",
  },
  ...(campaign2027DonationsVisible && !campaign2027Demo ? [{
    question: "Mình kiểm tra khoản ủng hộ bằng cách nào?",
    answer: "Nếu bạn đã tạo mã VietQR riêng, hãy giữ mã tra cứu mà trang hiển thị sau khi tạo. Dùng mã này ở mục Ủng hộ 2027 để xem trạng thái đối soát.",
  }] : []),
] as const

export function CampaignRoute() {
  const { foliage } = campaign2027Artwork

  return (
    <section id="lo-trinh" className="xtn27-route" aria-labelledby="lo-trinh-title" data-xtn27-art-stop="compact">
      {foliage && (
        <div className="xtn27-route-foliage" aria-hidden="true">
          <Image src={foliage} alt="" fill sizes="(max-width: 760px) 96px, 240px" />
        </div>
      )}
      <div className="xtn27-shell xtn27-route-inner">
        <div className="xtn27-route-heading" data-xtn27-reveal>
          <div>
            <p className="xtn27-eyebrow">Lộ trình chiến dịch</p>
            <h2 className="xtn27-section-title" id="lo-trinh-title">Từ chuẩn bị đến tổng kết</h2>
          </div>
          <p>Chuyến đi diễn ra ngày <strong>{dateLabel}</strong> tại <strong>{location}</strong>.</p>
        </div>
        <ol className="xtn27-route-steps" data-xtn27-stagger>
          {route.map(({ phase, title, description }) => (
            <li key={phase}>
              <p className="xtn27-eyebrow">{phase}</p>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <a href={campaign2027DonationsVisible ? "#ung-ho" : "#gian-hang"} className="xtn27-text-link">
          {campaign2027DonationsVisible ? "Xem cách ủng hộ" : "Xem gian hàng gây quỹ"} <ArrowUpRight aria-hidden="true" size={18} />
        </a>
      </div>
    </section>
  )
}

export function CampaignQuestions() {
  return (
    <section id="thac-mac" className="xtn27-questions" aria-labelledby="thac-mac-title" data-xtn27-art-stop="compact">
      <div className="xtn27-shell xtn27-questions-inner" data-xtn27-reveal>
        <div>
          <h2 className="xtn27-section-title" id="thac-mac-title">Câu hỏi thường gặp</h2>
        </div>
        <div className="xtn27-questions-list">
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>
                {question}
                <Plus className="xtn27-question-open" size={19} aria-hidden="true" />
                <Minus className="xtn27-question-close" size={19} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
