type CampaignShopImage = {
  src: `/products/${string}` | `/media/campaign-2027/shop/${string}`
  alt: string
  width: number
  height: number
}

export type CampaignShopProduct = {
  id: string
  name: string
  description: string
  priceVnd: number
  images: readonly [CampaignShopImage, ...CampaignShopImage[]]
}

const creamPuffs = { src: "/products/su-kem.png", alt: "Bánh su kem", width: 1000, height: 1000 } as const
const friedPasta = { src: "/products/nui-chien.png", alt: "Nui chiên", width: 350, height: 350 } as const

export const campaign2027ShopArchive = [creamPuffs, friedPasta] as const

export const campaign2027DemoCatalog: readonly CampaignShopProduct[] = [
  {
    id: "banh-su-kem",
    name: "Bánh su kem",
    description: "Hộp bánh vỏ mềm với nhân kem mát.",
    priceVnd: 25_000,
    images: [creamPuffs],
  },
  {
    id: "nui-chien",
    name: "Nui chiên",
    description: "Nui chiên giòn, đóng túi để dễ mang theo.",
    priceVnd: 20_000,
    images: [friedPasta],
  },
  {
    id: "combo-an-vat",
    name: "Combo ăn vặt",
    description: "Một hộp bánh su kem và một túi nui chiên.",
    priceVnd: 40_000,
    images: [creamPuffs, friedPasta],
  },
]

// Publish only products and prices confirmed for this campaign.
export const campaign2027ShopCatalog: readonly CampaignShopProduct[] = []
