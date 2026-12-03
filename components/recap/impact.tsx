import { Flower2 } from "lucide-react";
import { recap } from "@/lib/recap-2026";
import NumberTicker from "./number-ticker";

export default function Impact() {
  return (
    <section
      id="impact"
      className="scene-impact"
      aria-labelledby="recap-impact-title"
    >
      <div className="recap-wrap">
        <div className="scene-section-label">
          <span>03 / DẤU ẤN</span>
          <span>YÊU THƯƠNG, BẰNG HÀNH ĐỘNG.</span>
        </div>
        <div className="scene-impact-heading">
          <h2 id="recap-impact-title">
            Một mùa xuân.
            <br />
            Nhiều đổi thay.
          </h2>
          <Flower2 size={70} strokeWidth={1} aria-hidden="true" />
        </div>
        <div className="scene-stats">
          {recap.stats.map(
            (stat: {
              value: number;
              label: string;
              source: string;
              suffix?: string;
            }) => (
              <div className="scene-stat" key={stat.label}>
                <div className="scene-stat-value">
                  <NumberTicker value={stat.value} />
                  {stat.suffix && (
                    <span className="scene-stat-suffix">{stat.suffix}</span>
                  )}
                </div>
                <h3>{stat.label}</h3>
                <p>{stat.source}</p>
              </div>
            ),
          )}
        </div>
        <div className="scene-impact-note">
          <span>NHỮNG CON SỐ CỦA CHIẾN DỊCH 2026</span>
          <p>Từ những bàn tay góp sức, những điều tốt đẹp được nối dài.</p>
        </div>
      </div>
    </section>
  );
}
