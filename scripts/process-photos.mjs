// Готовит фото рецептов: photos/<slug>.<ext> -> public/recipes/<slug>-<ширина>.webp
import { mkdir, readdir, stat } from 'node:fs/promises'
import { extname, join } from 'node:path'
import sharp from 'sharp'

const SOURCE_DIR = 'photos'
const OUTPUT_DIR = 'public/recipes'
const WIDTHS = [640, 1280]
const ASPECT_RATIO = 4 / 3
const SOURCE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

// Единый вид: общий кадр 4:3, выровненный контраст, чуть теплее и спокойнее по цвету
const WARM_MATRIX = [
  [1.03, 0, 0],
  [0, 1.0, 0],
  [0, 0, 0.95],
]

async function isUpToDate(sourcePath, outputPath) {
  try {
    const [source, output] = await Promise.all([stat(sourcePath), stat(outputPath)])
    return output.mtimeMs >= source.mtimeMs
  }
  catch {
    return false
  }
}

await mkdir(OUTPUT_DIR, { recursive: true })
const isForced = process.argv.includes('--force')
const files = (await readdir(SOURCE_DIR)).filter((file) => SOURCE_EXTENSIONS.has(extname(file).toLowerCase()))

let processedCount = 0
for (const file of files) {
  const slug = file.slice(0, -extname(file).length)
  const sourcePath = join(SOURCE_DIR, file)
  for (const width of WIDTHS) {
    const outputPath = join(OUTPUT_DIR, `${slug}-${width}.webp`)
    if (!isForced && await isUpToDate(sourcePath, outputPath)) {
      continue
    }
    await sharp(sourcePath)
      .rotate()
      .resize(width, Math.round(width / ASPECT_RATIO), { fit: 'cover', position: sharp.strategy.attention })
      .normalise({ lower: 1, upper: 99.5 })
      .recomb(WARM_MATRIX)
      .modulate({ saturation: 0.94 })
      .webp({ quality: 78 })
      .toFile(outputPath)
    processedCount++
  }
}

console.log(`Фото: ${files.length}, обновлено файлов: ${processedCount}`)
