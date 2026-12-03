import media from './recap-media.json'

export const recapArtwork = media.artwork

export type RecapPhoto = {
  id: string
  src: string
  width: number
  height: number
  alt: string
  caption: string
  chapter: string
  blurDataURL: string
  focalPoint?: string
}

const photos: RecapPhoto[] = media.photos
const photo = (id: string): RecapPhoto => {
  const result = photos.find((item) => item.id === id)
  if (!result) throw new Error(`Missing campaign photograph: ${id}`)
  return result
}

// Facts transcribed from the original campaign Activities and Hero components.
// Keep this edition tied to 2026 when updating the interface for later years.
export const recap = {
  year: 2026,
  title: 'Gùi xuân, gieo bản nhỏ',
  subtitle: 'Một mùa xuân đã qua. Những điều tử tế ở lại.',
  location: 'A Lưới',
  dates: '31.01 — 01.02.2026',
  hero: photo('photo-36'),
  intro: photo('photo-22'),
  closing: photo('photo-31'),
  chapters: [
    {
      id: 'community',
      number: '01',
      title: 'Gieo những điều bền lâu.',
      eyebrow: 'Công trình cộng đồng',
      description: 'Từ những mầm xanh đến ánh đèn trên đường quê, chúng mình cùng góp sức cho những điều có thể tiếp tục lớn lên sau chuyến đi.',
      image: photo('photo-03'),
      details: [
        'Trồng 52 cây vàng anh lá mít tại Nhà trưng bày chiến tích đồi A Biah.',
        'Lắp đặt 10 cột đèn năng lượng mặt trời thắp sáng đường quê.',
        'Sửa chữa sân bóng chuyền: thay 2 cột bóng, tặng 1 lưới, 2 bóng và sơn lại mặt sân.',
        'Bàn giao các công trình Thắp sáng đường quê, Mầm xanh tình nguyện và Không gian thể thao.',
      ],
    },
    {
      id: 'sharing',
      number: '02',
      title: 'Mang yêu thương đến gần.',
      eyebrow: 'Sẻ chia',
      description: 'Mỗi phần quà là tấm lòng được gửi gắm từ những người đồng hành, theo chân tình nguyện viên đến với bà con và các em nhỏ ở A Lưới.',
      image: photo('photo-10'),
      details: [
        'Tặng quà cho 15 hộ gia đình có hoàn cảnh khó khăn.',
        'Trao 50 phần quà cho các em trẻ em vùng cao.',
        'Gửi tặng 200 phần áo quần và hơn 50 gấu bông được mọi người quyên góp.',
        'Thăm và tặng quà cho Đồn Biên phòng và Đoàn xã A Lưới.',
      ],
    },
    {
      id: 'connection',
      number: '03',
      title: 'Ở lại trong nhau một mùa xuân.',
      eyebrow: 'Kết nối',
      description: 'Cùng học, cùng chơi, cùng làm thiệp. Những cuộc gặp ngắn ngủi đã trở thành những kỷ niệm để chúng mình mang theo.',
      image: photo('photo-26'),
      details: [
        'Vui chơi lồng ghép dạy học, làm thiệp và tập dân vũ cùng các em.',
        'Tổ chức đêm giao lưu văn hóa, văn nghệ giữa tình nguyện viên và người dân địa phương.',
        'Tham quan và nghe giới thiệu lịch sử tại Nhà trưng bày chứng tích chiến tranh Đồi A Biah.',
      ],
    },
  ],
  stats: [
    { value: 52, label: 'Cây xanh được trồng', source: 'Tổng kết hoạt động 2026 · Mầm xanh tình nguyện' },
    { value: 10, label: 'Cột đèn năng lượng mặt trời', source: 'Tổng kết hoạt động 2026 · Thắp sáng đường quê' },
    { value: 15, label: 'Gia đình nhận quà', source: 'Tổng kết hoạt động 2026 · Thăm hỏi hộ gia đình' },
    { value: 50, label: 'Phần quà cho các em', source: 'Tổng kết hoạt động 2026 · Trẻ em vùng cao' },
  ],
  photos,
}
