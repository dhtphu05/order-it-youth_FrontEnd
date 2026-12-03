import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="recap-footer">
      <div className="recap-footer-top">
        <div>
          <p className="recap-eyebrow">KẾT NỐI NHỮNG TẤM LÒNG</p>
          <h2>
            Mùa xuân đi qua.
            <br />
            <span>Yêu thương ở lại.</span>
          </h2>
        </div>
        <div className="recap-footer-contact">
          <p>
            Liên Chi Đoàn Khoa Công nghệ Thông tin
            <br />
            Trường Đại học Bách khoa — Đại học Đà Nẵng
          </p>
          <a href="mailto:endiezzhang13@gmail.com">
            Gửi lời nhắn cho chúng mình{" "}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a href="tel:0868786031">0868 786 031</a>
        </div>
      </div>
      <div className="recap-footer-bottom">
        <span>© 2026 · Xuân Tình Nguyện</span>
        <span>Được lưu giữ bằng tất cả yêu thương.</span>
        <a href="#top">Về đầu trang ↑</a>
      </div>
    </footer>
  );
}
