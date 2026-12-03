import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(root, 'public/media/recap-2026')
const hash = (buffer) => createHash('sha256').update(buffer).digest('hex')
// Explicit allowlist from the original campaign gallery; unrelated images are excluded.
const sources = [
  ['622912485_1585853886883410_754634918578593989_n.jpg', 'Hậu cần chuẩn bị bữa ăn cho chiến dịch', 'sharing'],
  ['622971074_1585605596908239_8726703496550319888_n.jpg', 'Đội dân vận bên những phần quà đã chuẩn bị', 'sharing'],
  ['624948176_1589447823190683_7013286695118099522_n.jpg', 'Tình nguyện viên lắp ráp đèn năng lượng mặt trời', 'community'],
  ['625257199_1589446706524128_4685604494069775165_n.jpg', 'Cùng dựng cột đèn thắp sáng đường quê', 'community'],
  ['625299013_1589448053190660_61564625022756704_n.jpg', 'Chuẩn bị cây xanh cho công trình tình nguyện', 'community'],
  ['625514268_1590546223080843_1572246246424026378_n.jpg', 'Trao quà cùng bà con tại A Lưới', 'sharing'],
  ['625749599_1592333772902088_4307864752414973758_n.jpg', 'Các em nhỏ cùng những phần quà của chiến dịch', 'sharing'],
  ['625894232_1590546149747517_5220802092330195304_n.jpg', 'Tình nguyện viên thăm hỏi người dân địa phương', 'sharing'],
  ['625993464_1589448099857322_1349206343918680944_n.jpg', 'Trồng cây vàng anh lá mít trong chiến dịch', 'community'],
  ['626044488_1590546346414164_4847775253696858806_n.jpg', 'Đến thăm và trao quà cho một gia đình ở A Lưới', 'sharing'],
  ['626099969_1590546013080864_6323770292996779329_n.jpg', 'Khoảnh khắc cùng bà con trong chuyến thăm gia đình', 'sharing'],
  ['626313150_1592334146235384_3838676514170332018_n.jpg', 'Nụ cười trong đêm giao lưu cùng các em', 'connection'],
  ['626352114_1592334502902015_6839880655389599739_n.jpg', 'Cùng các em lưu lại kỷ niệm của đêm giao lưu', 'connection'],
  ['626546297_1589448176523981_7850736008035410045_n.jpg', 'Chung tay chuẩn bị công trình cộng đồng', 'community'],
  ['626662306_1592334412902024_1979713207325240192_n.jpg', 'Những tấm thiệp đầy màu sắc được các em làm nên', 'connection'],
  ['626814370_1589445526524246_8342621629114652831_n.jpg', 'Chăm chút cho những mầm xanh mới trồng', 'community'],
  ['627205552_1592334556235343_3506653509502845766_n.jpg', 'Tình nguyện viên và các em bên sân trường', 'connection'],
  ['627541683_1589448016523997_6339556732057077429_n.jpg', 'Mang đèn năng lượng mặt trời đến điểm lắp đặt', 'community'],
  ['627693539_1589446029857529_4349782102912810047_n.jpg', 'Ghế lưu niệm của chiến dịch Xuân Tình Nguyện 2026', 'community'],
  ['627721605_1592334029568729_2181095463769313002_n.jpg', 'Cùng các em tham gia hoạt động tập thể', 'connection'],
  ['627849132_1590546443080821_3410677583275305945_n.jpg', 'Thăm và trao quà tại đơn vị biên phòng', 'sharing'],
  ['627872152_1592333779568754_4325154320029400307_n.jpg', 'Một em nhỏ giới thiệu tấm thiệp tự tay làm', 'connection'],
  ['627983776_1592334326235366_5357576339445905766_n.jpg', 'Phân loại những món quà được mọi người gửi tặng', 'sharing'],
  ['628155965_1592334566235342_8500999826920714733_n.jpg', 'Không khí hoạt động tập thể cùng các em nhỏ', 'connection'],
  ['628715821_1592334139568718_7985297000392580175_n.jpg', 'Những bàn tay cùng giơ cao trong trò chơi tập thể', 'connection'],
  ['628783573_1592334076235391_2722116047458902325_n.jpg', 'Giờ vui chơi và học cùng các em nhỏ', 'connection'],
  ['629138809_1592334432902022_8483664310315785678_n.jpg', 'Tình nguyện viên cùng các em vui chơi ngoài sân', 'connection'],
  ['629154766_1590546016414197_2804424312938555796_n.jpg', 'Bàn giao công trình của chiến dịch tại địa phương', 'community'],
  ['629273601_1592334336235365_8476555628143232172_n.jpg', 'Gấu bông quyên góp chờ được gửi đến các em', 'sharing'],
  ['DSC00177.jpg', 'Một khoảnh khắc vui bên bậc thềm sân trường', 'connection'],
  ['DSC00193.jpg', 'Tập thể tình nguyện viên lưu lại một mùa xuân đáng nhớ', 'connection'],
  ['DSC00214 (1).jpg', 'Tình nguyện viên bên những tấm thiệp của các em', 'connection'],
  ['DSC00250.jpg', 'Những người bạn đồng hành trong chiến dịch', 'connection'],
  ['DSC00436.jpg', 'Cùng nhau ghi lại một khoảnh khắc ở sân trường', 'connection'],
  ['DSC08977-Enhanced-NR.jpg', 'Ảnh tập thể trong đêm giao lưu tại địa phương', 'connection'],
  ['DSC09055.jpg', 'Tập thể tình nguyện viên trước sân trường tại A Lưới', 'connection'],
]

await mkdir(output, { recursive: true })
const photos = []
for (const [index, [filename, caption, chapter]] of sources.entries()) {
  const original = await readFile(path.join(root, 'public/xtn26', filename))
  const id = `photo-${String(index + 1).padStart(2, '0')}`
  const maxDimension = filename === 'DSC09055.jpg' ? 3840 : 2560
  const limit = filename === 'DSC09055.jpg' ? 500_000 : 800_000
  let result
  for (const quality of [82, 76, 68, 60, 52, 44]) {
    result = await sharp(original).rotate().resize({ width: maxDimension, height: maxDimension, fit: 'inside', withoutEnlargement: true }).webp({ quality, effort: 6 }).toBuffer({ resolveWithObject: true })
    if (result.data.length <= limit) break
  }
  if (result.data.length > limit) throw new Error(`${filename} exceeds ${limit} byte image budget`)
  const outputSha256 = hash(result.data)
  const destination = `${id}.${outputSha256.slice(0, 12)}.webp`
  await writeFile(path.join(output, destination), result.data)
  const blur = await sharp(result.data).resize({ width: 20, height: 20, fit: 'inside' }).blur().webp({ quality: 35 }).toBuffer()
  photos.push({ id, src: `/media/recap-2026/${destination}`, width: result.info.width, height: result.info.height, alt: caption, caption, chapter, blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`, ...(id === 'photo-36' ? { focalPoint: '50% 58%' } : {}), source: `/xtn26/${filename}`, sourceSha256: hash(original), outputSha256, bytes: result.data.length })
}
// Reuse original campaign artwork, preserving transparency and the untouched sources.
async function prepareArtwork(source, filename, maxWidth, limit, quality = 85) {
  const original = await readFile(path.join(root, 'public', source))
  let result
  for (const candidateQuality of [quality, 76, 68, 60, 52, 44]) {
    result = await sharp(original, { limitInputPixels: 100_000_000 }).resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: candidateQuality, effort: 6 }).toBuffer({ resolveWithObject: true })
    if (result.data.length <= limit) break
  }
  if (result.data.length > limit) throw new Error(`${source} exceeds ${limit} byte artwork budget`)
  await writeFile(path.join(output, filename), result.data)
  return { src: `/media/recap-2026/${filename}`, width: result.info.width, height: result.info.height, source: `/${source}`, sourceSha256: hash(original), outputSha256: hash(result.data), bytes: result.data.length }
}
const artwork = {
  background: await prepareArtwork('bg3.png', 'background.webp', 2560, 450_000),
  title: await prepareArtwork('new_title2.svg', 'campaign-title.webp', 1400, 450_000),
  partners: await prepareArtwork('logo.svg', 'partner-logos.webp', 854, 80_000, 90),
}
// Preserve the original title-only manifest interface for existing consumers.
const branding = { ...artwork.title, sha256: artwork.title.outputSha256 }
// Browsers request favicons outside next/image; do not transfer the 472 KB master.
await sharp(path.join(root, 'public/final_main_logo.png')).resize(48, 48).png({ compressionLevel: 9 }).toFile(path.join(output, 'campaign-icon.png'))
await writeFile(path.join(root, 'lib/recap-media.json'), `${JSON.stringify({ version: 1, photos, artwork, branding }, null, 2)}\n`)
console.log(`Prepared ${photos.length} campaign photos (${(photos.reduce((n, photo) => n + photo.bytes, 0) / 1_000_000).toFixed(2)} MB); hero ${(photos.at(-1).bytes / 1000).toFixed(0)} KB; artwork ${Object.values(artwork).reduce((n, image) => n + image.bytes, 0)} bytes`)
