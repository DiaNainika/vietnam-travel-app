// Turning an uploaded file into something we can view reliably offline on an iPhone.
// - Photos are shrunk to max 2400 px (JPEG) so they don't fill the phone.
// - PDFs are kept as-is (for sharing), and each page is also rendered to a JPEG with pdf.js,
//   because iPhone web apps can't reliably display multi-page PDFs inline.

const MAX = 2400

async function canvasToJpeg(canvas: HTMLCanvasElement, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode image'))), 'image/jpeg', quality))
}

export async function shrinkImage(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return canvasToJpeg(canvas)
}

export async function renderPages(original: Blob, fileType: 'image' | 'pdf'): Promise<Blob[]> {
  if (fileType === 'image') return [original]
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await original.arrayBuffer()) }).promise
  const pages: Blob[] = []
  for (let i = 1; i <= Math.min(pdf.numPages, 15); i++) {
    const page = await pdf.getPage(i)
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: Math.min(2, MAX / Math.max(base.width, base.height)) })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    await page.render({ canvas, viewport }).promise
    pages.push(await canvasToJpeg(canvas))
  }
  return pages
}
