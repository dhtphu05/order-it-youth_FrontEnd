import Image from "next/image";
import { ArrowUpRight, Asterisk, Flower2 } from "lucide-react";
import { recap } from "@/lib/recap-2026";

export default function Closing() {
  return (
    <footer className="scene-closing">
      <div className="scene-closing-photo">
        <Image
          src={recap.closing.src}
          alt={recap.closing.alt}
          fill
          sizes="100vw"
          placeholder="blur"
          blurDataURL={recap.closing.blurDataURL}
        />
        <div className="scene-closing-shade" />
        <div className="recap-wrap scene-closing-content">
          <span className="scene-eyebrow">06 / LỜI CẢM ƠN</span>
          <Flower2
            className="scene-closing-flower"
            size={100}
            strokeWidth={0.8}
            aria-hidden="true"
          />
          <h2>
            Xuân đã đến.
            <br />
            <span>Thương còn mãi.</span>
          </h2>
          <p>
            Cảm ơn bạn đã là một phần của hành trình.
            <br />
            Hẹn gặp lại, trên những chặng đường yêu thương.
          </p>
          <a href="#top" className="scene-closing-back">
            Về đầu câu chuyện <ArrowUpRight size={22} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="recap-wrap scene-footer">
        <a href="#top" aria-label="IT YOUTH 2026 — về đầu trang">
          <Asterisk aria-hidden="true" size={27} />
          <strong>
            IT YOUTH <span>2026</span>
          </strong>
        </a>
        <p>Gùi xuân, gieo bản nhỏ.</p>
        <span>ĐƯỢC LƯU GIỮ BẰNG YÊU THƯƠNG.</span>
      </div>
    </footer>
  );
}
