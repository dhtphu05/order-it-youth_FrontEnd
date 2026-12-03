import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import sharp from 'sharp'

const root = new URL('../../', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('lib/recap-media.json', root), 'utf8'))
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
const publicFile = (src) => new URL(`public${src}`, root)

test('the campaign manifest includes unique, accessible photographs in all three chapters', () => {
  assert.equal(manifest.version, 1)
  assert.equal(manifest.photos.length, 36)
  assert.equal(new Set(manifest.photos.map((photo) => photo.id)).size, manifest.photos.length)
  assert.equal(new Set(manifest.photos.map((photo) => photo.source)).size, manifest.photos.length)
  assert.deepEqual([...new Set(manifest.photos.map((photo) => photo.chapter))].sort(), ['community', 'connection', 'sharing'])
  for (const photo of manifest.photos) {
    assert.ok(photo.alt.trim().length > 15, `${photo.id} needs meaningful alt text`)
    assert.ok(photo.caption.trim().length > 15, `${photo.id} needs a caption`)
    assert.match(photo.src, /^\/media\/recap-2026\/photo-\d{2}\.[a-f0-9]{12}\.webp$/)
    assert.ok(photo.width > 0 && photo.height > 0)
    assert.ok(photo.src.includes(photo.outputSha256.slice(0, 12)), 'immutable image URL must match its contents')
  }
})

test('prepared media has correct dimensions, byte budgets, hashes and decodable blur placeholders', async () => {
  for (const photo of manifest.photos) {
    const bytes = await readFile(publicFile(photo.src))
    const metadata = await sharp(bytes).metadata()
    assert.equal(metadata.format, 'webp')
    assert.equal(metadata.width, photo.width, photo.id)
    assert.equal(metadata.height, photo.height, photo.id)
    assert.equal(bytes.length, photo.bytes, photo.id)
    assert.equal(digest(bytes), photo.outputSha256, photo.id)
    assert.ok(bytes.length <= (photo.id === 'photo-36' ? 500_000 : 800_000), `${photo.id} exceeds image budget`)
    assert.ok(Math.max(photo.width, photo.height) <= (photo.id === 'photo-36' ? 3840 : 2560), photo.id)
    assert.match(photo.blurDataURL, /^data:image\/webp;base64,/)
    const blur = await sharp(Buffer.from(photo.blurDataURL.split(',')[1], 'base64')).metadata()
    assert.ok(blur.width <= 20 && blur.height <= 20)
  }
})

test('original campaign photography is preserved byte for byte', async () => {
  for (const photo of manifest.photos) {
    assert.equal(digest(await readFile(publicFile(photo.source))), photo.sourceSha256, photo.source)
  }
})

test('original campaign artwork and partner logos are preserved with optimized derivatives', async () => {
  assert.deepEqual(Object.keys(manifest.artwork).sort(), ['background', 'partners', 'title'])
  assert.equal(manifest.artwork.background.source, '/bg3.png')
  assert.equal(manifest.artwork.title.source, '/new_title2.svg')
  assert.equal(manifest.artwork.partners.source, '/logo.svg')
  for (const [name, artwork] of Object.entries(manifest.artwork)) {
    const bytes = await readFile(publicFile(artwork.src))
    const metadata = await sharp(bytes).metadata()
    assert.equal(digest(bytes), artwork.outputSha256, name)
    assert.equal(digest(await readFile(publicFile(artwork.source))), artwork.sourceSha256, `${name} original`)
    assert.equal(bytes.length, artwork.bytes, name)
    assert.equal(metadata.width, artwork.width, name)
    assert.equal(metadata.height, artwork.height, name)
    assert.equal(metadata.format, 'webp')
    assert.ok(bytes.length <= (name === 'partners' ? 80_000 : 450_000), `${name} exceeds image budget`)
    if (name === 'partners') assert.equal(metadata.hasAlpha, true, 'partner logo transparency')
  }
  assert.equal(manifest.branding.src, manifest.artwork.title.src)
  assert.equal(manifest.branding.sha256, manifest.artwork.title.outputSha256)
  const icon = await readFile(new URL('public/media/recap-2026/campaign-icon.png', root))
  const iconMetadata = await sharp(icon).metadata()
  assert.equal(iconMetadata.width, 48)
  assert.equal(iconMetadata.height, 48)
  assert.ok(icon.length < 10_000, 'favicon must not serve the full-size campaign logo')
})
