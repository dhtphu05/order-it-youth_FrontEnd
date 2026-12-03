import Link from "next/link";

export default function NotFound() {
  return (
    <main className="recap-not-found">
      <p className="recap-eyebrow">404 · LẠC MỘT NHỊP</p>
      <h1>
        Hẹn bạn ở<br />
        mùa xuân.
      </h1>
      <p>Trang bạn tìm không còn ở đây. Những câu chuyện vẫn đang chờ.</p>
      <Link href="/">Trở về hành trình ↗</Link>
    </main>
  );
}
