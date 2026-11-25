import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

await mkdir(new URL('../public/icons/', import.meta.url), { recursive: true })
const source = fileURLToPath(new URL('../public/icon.svg', import.meta.url))
for (const [name, size] of [
  ['icon-192', 192],
  ['icon-512', 512],
  ['apple-touch-icon', 180],
]) {
  await sharp(source)
    .resize(size)
    .png()
    .toFile(fileURLToPath(new URL(`../public/icons/${name}.png`, import.meta.url)))
}
// An opaque background and generous safe zone keep the mark intact when masked.
const mark = await sharp(source).resize(400).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#11171b' } })
  .composite([{ input: mark, gravity: 'centre' }])
  .png()
  .toFile(fileURLToPath(new URL('../public/icons/maskable-512.png', import.meta.url)))
