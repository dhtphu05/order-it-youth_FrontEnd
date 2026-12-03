"use client"

import { ArrowUpRight, MessageCircle } from "lucide-react"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export default function ShopMessenger({
  demo,
  product,
  messengerUrl,
  organizerPage,
}: {
  demo: boolean
  product: string
  messengerUrl: string | null
  organizerPage: string
}) {
  const label = `Liên hệ Messenger về ${product}`

  if (!demo) {
    if (!messengerUrl) {
      return (
        <a className="xtn27-text-link" href={organizerPage} target="_blank" rel="noreferrer">
          Xem fanpage ban tổ chức <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      )
    }
    return (
      <a className="xtn27-shop-contact" href={messengerUrl} aria-label={label} target="_blank" rel="noreferrer">
        <MessageCircle aria-hidden="true" size={18} /> Liên hệ Messenger
      </a>
    )
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="xtn27-shop-contact" aria-label={label}>
          <MessageCircle aria-hidden="true" size={18} /> Liên hệ Messenger
        </button>
      </DialogTrigger>
      <DialogContent className="xtn27-shop-messenger-dialog" showCloseButton={false}>
        <DialogHeader className="xtn27-shop-messenger-header">
          <div className="xtn27-shop-messenger-symbol" aria-hidden="true"><MessageCircle size={23} /></div>
          <DialogTitle>Liên hệ qua Messenger</DialogTitle>
          <DialogDescription>Bản xem trước của gian hàng. Tin nhắn chưa được gửi.</DialogDescription>
        </DialogHeader>
        <p className="xtn27-shop-message">Chào ban tổ chức, mình muốn hỏi thêm về sản phẩm {product} của gian hàng Dệt Nắng Miền Quế.</p>
        <DialogFooter className="xtn27-shop-messenger-actions">
          <a href={organizerPage} target="_blank" rel="noreferrer">
            Xem fanpage ban tổ chức <ArrowUpRight aria-hidden="true" size={17} />
          </a>
          <DialogClose asChild><button type="button">Đóng bản xem trước</button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
