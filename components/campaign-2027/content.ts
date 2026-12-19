export const campaign2027 = {
  name: "Dệt Nắng Miền Quế",
  edition: "Xuân Tình Nguyện 2027",
  tagline: "Vượt đèo mang nắng ấm, cùng bản đón xuân về",
  organizer: "Liên chi Đoàn Khoa Công nghệ Thông tin",
  university: "Trường Đại học Bách khoa – Đại học Đà Nẵng",
  schedule: {
    dateLabel: "23–24/01/2027",
    location: "Nam Trà My, Đà Nẵng",
    departureAt: "2027-01-23T04:00:00+07:00",
  },
  organizerIcon: "/media/campaign-2027/organizer-icon.png",
  campaignMark: "/media/campaign-2027/canva/campaign-mark.webp",
  links: [
    { id: "chien-dich", label: "Chiến dịch" },
    { id: "ung-ho", label: "Ủng hộ 2027" },
    { id: "gian-hang", label: "Gian hàng" },
    { id: "hoat-dong", label: "Hoạt động" },
    { id: "nhin-lai-2026", label: "Nhìn lại 2026" },
    { id: "khoanh-khac", label: "Khoảnh khắc" },
    { id: "ban-to-chuc", label: "Ban tổ chức" },
    { id: "lo-trinh", label: "Lộ trình" },
    { id: "sao-ke", label: "Sao kê" },
  ],
} as const

type CanvaTextLayer = { src: string; width: number; height: number }

// The landscape and poster preserve any marks from the original Canva export.
export const campaign2027Artwork: {
  landscape?: string
  landscapeMobile?: string
  poster?: { src: string; width: number; height: number }
  ribbon?: string
  cloud?: string
  foliage?: string
  stone?: string
  editionWordmark?: CanvaTextLayer
  wordmarkLead?: CanvaTextLayer
  wordmarkTrail?: CanvaTextLayer
  taglineWordmark?: CanvaTextLayer
} = {
  landscape: "/media/campaign-2027/canva/landscape.webp",
  poster: { src: "/media/campaign-2027/canva/poster-canva.webp", width: 1600, height: 1067 },
  ribbon: "/media/campaign-2027/canva/ribbon.webp",
  cloud: "/media/campaign-2027/canva/cloud.webp",
  foliage: "/media/campaign-2027/canva/foliage.webp",
  stone: "/media/campaign-2027/canva/accent-stone.webp",
  editionWordmark: { src: "/media/campaign-2027/canva/chien-dich-2027.webp", width: 1410, height: 111 },
  wordmarkLead: { src: "/media/campaign-2027/canva/det-nang.webp", width: 1240, height: 624 },
  wordmarkTrail: { src: "/media/campaign-2027/canva/mien-que.webp", width: 1240, height: 624 },
  taglineWordmark: { src: "/media/campaign-2027/canva/khau-hieu.webp", width: 1431, height: 75 },
}
