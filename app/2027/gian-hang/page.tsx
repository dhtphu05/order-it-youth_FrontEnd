import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react"
import { campaign2027, campaign2027Artwork } from "@/components/campaign-2027/content"
import { campaign2027Demo } from "@/components/campaign-2027/demo-config"
import CampaignRouteTransition from "@/components/campaign-2027/route-transition"
import { campaign2027DemoCatalog, campaign2027ShopArchive, campaign2027ShopCatalog } from "@/components/campaign-2027/shop-catalog"
import ShopMessenger from "@/components/campaign-2027/shop-messenger"
import "./shop.css"

const title = "Gian hàng gây quỹ"
const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
})

const organizerPage = "https://www.facebook.com/profile.php?id=61555252208653"
const configuredMessengerUrl = process.env.CAMPAIGN_2027_MESSENGER_URL?.trim() ?? ""
const messengerUrl = /^https:\/\/(?:m\.me\/|(?:www\.)?messenger\.com\/t\/)[a-z\d._-]+\/?$/i.test(configuredMessengerUrl)
  ? configuredMessengerUrl
  : null

export const metadata: Metadata = {
  title: `${title} · ${campaign2027.name}`,
  description: `Danh mục gây quỹ của ${campaign2027.edition} và cách đồng hành với chiến dịch.`,
  alternates: { canonical: "/2027/gian-hang" },
}

export default function CampaignShopPage() {
  const { landscape, ribbon, foliage } = campaign2027Artwork
  const catalog = campaign2027Demo ? campaign2027DemoCatalog : campaign2027ShopCatalog
  const hasProducts = catalog.length > 0

  return (
    <CampaignRouteTransition>
      <main className="xtn27-shop" id="noi-dung-2027" tabIndex={-1} aria-labelledby="gian-hang-2027-title">
        <section className="xtn27-shop-hero">
          <div className="xtn27-shell xtn27-shop-hero-inner">
            <div className="xtn27-shop-heading">
              <Link href="/2027" transitionTypes={["campaign-back"]} className="xtn27-text-link xtn27-shop-back">
                <ArrowLeft aria-hidden="true" size={17} /> Về chiến dịch
              </Link>
              <p className="xtn27-eyebrow">{campaign2027.edition}</p>
              <h1 id="gian-hang-2027-title">{title}</h1>
              <p>Gian hàng của Dệt Nắng Miền Quế gây quỹ cho những hoạt động cùng bà con và các em trong mùa xuân 2027.</p>
              <div className="xtn27-shop-actions">
                {hasProducts && <a className="xtn27-pill" href="#san-pham-2027">Xem sản phẩm <ArrowDown aria-hidden="true" size={17} /></a>}
                <Link
                  href="/2027#ung-ho"
                  transitionTypes={["campaign-back"]}
                  className={hasProducts ? "xtn27-text-link" : "xtn27-pill"}
                >
                  Ủng hộ qua VietQR <ArrowUpRight aria-hidden="true" size={18} />
                </Link>
              </div>
            </div>

            <div className="xtn27-shop-art" aria-hidden="true">
              {landscape && (
                <div className="xtn27-shop-landscape">
                  <Image src={landscape} alt="" fill sizes="(max-width: 760px) 83vw, 44vw" loading="eager" />
                </div>
              )}
              {foliage && (
                <div className="xtn27-shop-foliage">
                  <Image src={foliage} alt="" fill sizes="(max-width: 760px) 24vw, 11vw" />
                </div>
              )}
              {ribbon && (
                <div className="xtn27-shop-ribbon">
                  <Image src={ribbon} alt="" fill sizes="(max-width: 760px) 86vw, 44vw" />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="xtn27-shop-catalog" id="san-pham-2027" aria-labelledby="san-pham-2027-title">
          <div className="xtn27-shell">
            {campaign2027Demo && <p className="xtn27-eyebrow">Bản xem trước</p>}
            <h2 className="xtn27-section-title" id="san-pham-2027-title">Sản phẩm 2027</h2>
            {campaign2027Demo && <p className="xtn27-shop-catalog-note">Sản phẩm và mức giá minh họa. Ảnh lấy từ gian hàng 2026.</p>}
            {hasProducts ? (
              <ul className="xtn27-shop-products">
                {catalog.map((product) => (
                  <li key={product.id} className="xtn27-shop-product">
                    <div className={product.images.length > 1 ? "xtn27-shop-product-image xtn27-shop-product-image--combo" : "xtn27-shop-product-image"}>
                      {product.images.map((image) => (
                        <Image
                          key={image.src}
                          src={image.src}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          sizes={product.images.length > 1 ? "(max-width: 540px) 43vw, (max-width: 900px) 22vw, 14vw" : "(max-width: 540px) 86vw, (max-width: 900px) 43vw, 28vw"}
                        />
                      ))}
                    </div>
                    <div className="xtn27-shop-product-copy">
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                      <p className="xtn27-shop-price">{money.format(product.priceVnd)}</p>
                      <ShopMessenger demo={campaign2027Demo} product={product.name} messengerUrl={messengerUrl} organizerPage={organizerPage} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="xtn27-shop-unpublished">
                <h3>Danh mục đang được chuẩn bị</h3>
                <p>Sản phẩm và giá sẽ được cập nhật tại đây khi ban tổ chức mở gian hàng.</p>
                <a className="xtn27-text-link" href={messengerUrl ?? organizerPage} target="_blank" rel="noreferrer">
                  {messengerUrl ? "Liên hệ Messenger" : "Xem fanpage ban tổ chức"} <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              </div>
            )}
          </div>
        </section>

        {!campaign2027Demo && <section className="xtn27-shop-archive" aria-labelledby="gian-hang-2026-title">
          <div className="xtn27-shell xtn27-shop-archive-inner">
            <div>
              <p className="xtn27-eyebrow">Ảnh gian hàng 2026</p>
              <h2 className="xtn27-section-title" id="gian-hang-2026-title">Gian hàng mùa trước</h2>
            </div>
            <div className="xtn27-shop-archive-photos">
              {campaign2027ShopArchive.map(({ alt: name, ...image }) => (
                <figure key={image.src}>
                  <Image {...image} alt="" sizes="(max-width: 760px) 42vw, 230px" />
                  <figcaption>{name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>}
      </main>
    </CampaignRouteTransition>
  )
}
