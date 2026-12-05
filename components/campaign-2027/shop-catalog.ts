type ShopImage = `/media/campaign-2027/shop/${string}.webp`

type CampaignShopProduct = {
  name: string
  priceVnd: number
  images: readonly [ShopImage] | readonly [ShopImage, ShopImage]
}

export const campaign2027OrderForm = "https://docs.google.com/forms/d/e/1FAIpQLSevqByAKMyE3gu17eRp3FloXrmNu9KlEZs4Kxjl2j-Dq3n0sw/viewform"

export const campaign2027ShopCatalog: readonly CampaignShopProduct[] = [
  {
    name: "Bánh mì phô mai sâu bò",
    priceVnd: 25_000,
    images: ["/media/campaign-2027/shop/banh-mi-pho-mai.webp"],
  },
  {
    name: "Bánh su kem truyền thống",
    priceVnd: 25_000,
    images: ["/media/campaign-2027/shop/banh-su-kem.webp"],
  },
  {
    name: "Bánh tráng Xì Lay vị cay",
    priceVnd: 15_000,
    images: ["/media/campaign-2027/shop/banh-trang-cay.webp"],
  },
  {
    name: "Bánh tráng Xì Lay vị phô mai",
    priceVnd: 15_000,
    images: ["/media/campaign-2027/shop/banh-trang-pho-mai.webp"],
  },
  {
    name: "Dây đeo thẻ",
    priceVnd: 35_000,
    images: ["/media/campaign-2027/shop/day-deo-the.webp"],
  },
  {
    name: "Móc khóa DUT",
    priceVnd: 15_000,
    images: ["/media/campaign-2027/shop/moc-khoa-dut-mat-truoc.webp", "/media/campaign-2027/shop/moc-khoa-dut-mat-sau.webp"],
  },
  {
    name: "Móc khóa linh vật Khoa CNTT",
    priceVnd: 15_000,
    images: ["/media/campaign-2027/shop/moc-khoa-linh-vat.webp"],
  },
]
