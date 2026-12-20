"use client"

import { Download } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"

async function downloadProviderPng(source: string): Promise<Blob> {
  const url = new URL(source)
  const options: RequestInit = {
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(10_000),
  }
  let response = await fetch(url, options).catch(() => null)
  if (!response?.ok && url.pathname.endsWith(".png")) {
    // The provider can redirect its PNG alias to SVG without CORS on the redirect.
    url.pathname = url.pathname.replace(/\.png$/, ".svg")
    response = await fetch(url, options)
  }
  if (!response?.ok) throw new Error("VietQR image unavailable")

  const image = await response.blob()
  const mediaType = image.type.split(";")[0]
  if (mediaType === "image/png") return image
  if (mediaType !== "image/svg+xml") throw new Error("Unexpected VietQR image format")

  const imageUrl = URL.createObjectURL(image)
  try {
    const graphic = new window.Image()
    graphic.src = imageUrl
    await graphic.decode()
    const canvas = document.createElement("canvas")
    canvas.width = graphic.naturalWidth
    canvas.height = graphic.naturalHeight
    const context = canvas.getContext("2d")
    if (!context) throw new Error("VietQR image rendering unavailable")
    context.drawImage(graphic, 0, 0)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(png => png ? resolve(png) : reject(new Error("VietQR PNG encoding failed")), "image/png")
    })
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}

export default function ReceiptQrDownload({ url }: { url: string }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function saveQr() {
    setBusy(true)
    setFailed(false)
    let objectUrl: string | undefined
    try {
      if (!url.startsWith("data:")) objectUrl = URL.createObjectURL(await downloadProviderPng(url))
      const link = document.createElement("a")
      link.href = objectUrl ?? url
      link.download = "vietqr-ung-ho-2027.png"
      link.click()
    } catch {
      setFailed(true)
    } finally {
      const downloadUrl = objectUrl
      if (downloadUrl) window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
      setBusy(false)
    }
  }

  return (
    <>
      <Button type="button" variant="outline" disabled={busy} onClick={saveQr}>
        <Download aria-hidden="true" />{busy ? "Đang tải ảnh QR…" : "Tải ảnh QR"}
      </Button>
      {failed && (
        <p className="xtn27-donation-error basis-full" role="alert">
          Chưa tải được ảnh VietQR. Bạn có thể <a className="underline" href={url} target="_blank" rel="noreferrer">mở ảnh để lưu</a>.
        </p>
      )}
    </>
  )
}
