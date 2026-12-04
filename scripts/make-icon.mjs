// Draws a placeholder 512x512 app icon (a gold bridge arch on navy) with no dependencies.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const S = 512
const navy = [20, 33, 61], gold = [252, 186, 3]
const px = Buffer.alloc((S * 4 + 1) * S)
const cx = 256, cy = 330, r = 150, w = 34
for (let y = 0; y < S; y++) {
  px[y * (S * 4 + 1)] = 0
  for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - cx, y - cy)
    const arch = y <= cy && Math.abs(d - r) <= w / 2
    const deck = y >= 300 && y <= 330 && x >= 70 && x <= 442
    const c = arch || deck ? gold : navy
    const i = y * (S * 4 + 1) + 1 + x * 4
    px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255
  }
}
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcTable[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 6
writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(px)), chunk('IEND', Buffer.alloc(0))]))
