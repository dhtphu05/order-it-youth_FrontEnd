import Image from "next/image";
import { ArrowUpRight, Asterisk } from "lucide-react";
import { recap } from "@/lib/recap-2026";
import ScrollReveal from "./scroll-reveal";

export default function Introduction() {
  return (
    <section className="scene-intro" aria-labelledby="recap-intro-title">
      <div className="recap-wrap">
        <div className="scene-section-label">
          <span>01 / LỜI MỞ ĐẦU</span>
          <Asterisk size={22} strokeWidth={1.2} aria-hidden="true" />
        </div>
        <div className="scene-intro-layout">
          <div className="scene-intro-portrait">
            <Image
              src={recap.intro.src}
              alt={recap.intro.alt}
              fill
              sizes="(max-width: 767px) 75vw, 28vw"
              placeholder="blur"
              blurDataURL={recap.intro.blurDataURL}
            />
            <span className="scene-photo-index">
              Một nụ cười, một mùa xuân.
            </span>
          </div>
          <div className="scene-intro-copy">
            <span className="scene-eyebrow" id="recap-intro-title">
              MỘT CHÚT SỨC TRẺ. MỘT MIỀN THƯƠNG.
            </span>
            <ScrollReveal>
              Chúng mình đi cùng nhau, mang theo một mùa xuân. Và trở về với
              thật nhiều điều để nhớ.
            </ScrollReveal>
            <div className="scene-intro-foot">
              <p>
                Ở A Lưới, những bàn tay cùng góp sức. Từ con đường được thắp
                sáng đến những món quà trao tận tay, mỗi điều nhỏ đều có một câu
                chuyện.
              </p>
              <a className="scene-text-link" href="#journey">
                Khám phá hành trình{" "}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
