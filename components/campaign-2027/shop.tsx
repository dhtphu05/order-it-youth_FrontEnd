import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { campaign2027OrderForm, campaign2027ShopCatalog } from "./shop-catalog"
import ShopProductViews from "./shop-product-views"
import "./shop.css"

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })
const imageSizes = "(max-width: 940px) 44vw, (max-width: 1390px) 22vw, 304px"

export default function CampaignShop() {
  return (
    <section className="xtn27-shop" id="gian-hang" aria-labelledby="gian-hang-title" data-xtn27-art-stop>
      <div className="xtn27-shell">
        <div className="xtn27-shop-heading" data-xtn27-reveal>
          <div>
            <h2 className="xtn27-section-title" id="gian-hang-title">Gian hàng gây quỹ</h2>
            <p>Mỗi món bạn chọn góp quỹ cho chuyến đi Nam Trà My. Chọn sản phẩm và gửi đơn qua biểu mẫu của chiến dịch.</p>
          </div>
          <a className="xtn27-pill" href={campaign2027OrderForm} target="_blank" rel="noopener noreferrer">
            Đặt đơn <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
        <ul className="xtn27-shop-products" role="list">
          {campaign2027ShopCatalog.map(({ name, priceVnd, images }) => (
            <li key={name} className="xtn27-shop-product" data-xtn27-reveal>
              {images.length === 2 ? (
                <ShopProductViews name={name} images={images} sizes={imageSizes} />
              ) : (
                <div className="xtn27-shop-product-image">
                  <Image src={images[0]} alt={name} fill sizes={imageSizes} />
                </div>
              )}
              <div className="xtn27-shop-product-copy">
                <h3>{name}</h3>
                <p className="xtn27-shop-price">{money.format(priceVnd)}</p>
                <a
                  className="xtn27-shop-order"
                  href={campaign2027OrderForm}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Đặt đơn: ${name}`}
                >
                  Đặt đơn <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
