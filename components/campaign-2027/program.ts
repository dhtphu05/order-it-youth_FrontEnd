import { recap, type RecapPhoto } from "@/lib/recap-2026"

type ProgramChapter = {
  id: string
  label: string
  headline: string
  description: string
  actions: readonly string[]
  photo: RecapPhoto
}

export const campaign2027Program = {
  heading: "Hoạt động 2027",
  description: "Chương trình dự kiến tiếp nối ba nhóm hoạt động từ chuyến đi A Lưới năm 2026.",
  photoCredit: "Ảnh tư liệu · Xuân Tình Nguyện 2026",
  chapters: [
    {
      id: "cong-trinh",
      label: "Công trình cộng đồng",
      headline: "Trồng cây, thắp sáng đường làng",
      description: "Cùng bà con chăm sóc không gian chung, từ tuyến đường làng đến sân chơi.",
      actions: [
        "Trồng và chăm sóc cây xanh ở không gian chung.",
        "Lắp đèn năng lượng mặt trời trên đường làng.",
        "Sửa sang sân chơi và không gian thể thao.",
      ],
      photo: recap.photos.find(({ id }) => id === "photo-09") ?? recap.chapters[0].image,
    },
    {
      id: "se-chia",
      label: "Sẻ chia",
      headline: "Thăm hỏi và trao quà Tết",
      description: "Đội tình nguyện chuẩn bị quà trước chuyến đi để gửi tận tay bà con và các em.",
      actions: [
        "Thăm hỏi và trao quà cho các gia đình cần hỗ trợ.",
        "Chuẩn bị phần quà cho các em nhỏ.",
        "Phân loại áo quần và gấu bông được gửi tặng.",
      ],
      photo: recap.photos.find(({ id }) => id === "photo-06") ?? recap.chapters[1].image,
    },
    {
      id: "ket-noi",
      label: "Kết nối",
      headline: "Sinh hoạt và giao lưu",
      description: "Cùng các em làm thiệp, tập dân vũ và gặp gỡ bà con trong buổi giao lưu.",
      actions: [
        "Vừa học vừa chơi, làm thiệp và tập dân vũ cùng các em.",
        "Tổ chức giao lưu văn hóa, văn nghệ với bà con.",
        "Tìm hiểu lịch sử và những câu chuyện của địa phương.",
      ],
      photo: recap.chapters[2].image,
    },
  ] as const satisfies readonly ProgramChapter[],
}
