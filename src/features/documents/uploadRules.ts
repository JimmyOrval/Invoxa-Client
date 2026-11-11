// Convenience checks only: the backend (UploadDocumentCommandValidator + magic bytes)
// is the enforcement. Keep these numbers in step with it.
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png']

export const ACCEPT_FILE = '.pdf,.jpg,.jpeg,.png'
// Camera input: JPEG/PNG only so a phone does not hand us HEIC (backend refuses it).
export const ACCEPT_CAMERA = 'image/jpeg,image/png'

export type UploadFileProblem = 'empty' | 'tooLarge' | 'badType'

export function checkUploadFile(file: File): UploadFileProblem | null {
    if (file.size === 0) return 'empty'
    if (file.size > MAX_UPLOAD_BYTES) return 'tooLarge'

    const dot = file.name.lastIndexOf('.')
    const extension = dot >= 0 ? file.name.slice(dot).toLowerCase() : ''
    if (!ALLOWED_EXTENSIONS.includes(extension)) return 'badType'

    return null
}

// Display only. Units stay Latin (B/KB/MB) in both languages; the caller wraps the
// result in the `num` utility so it stays left-to-right inside Arabic text.
export function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Convenience mirror of the backend's magic-byte check (FileSignature). Deliberately lenient:
// it must never refuse something the server would accept. The server stays the enforcement.
export async function hasKnownSignature(file: File): Promise<boolean> {
    const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer())
    const startsWith = (...bytes: number[]) => bytes.every((byte, i) => head[i] === byte)

    if (startsWith(0xff, 0xd8, 0xff)) return true // JPEG
    if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return true // PNG

    // PDF: "%PDF-", tolerated anywhere in the first 1024 bytes
    const pdf = [0x25, 0x50, 0x44, 0x46, 0x2d]
    for (let i = 0; i + pdf.length <= head.length; i++) {
        if (pdf.every((byte, j) => head[i + j] === byte)) return true
    }
    return false
}