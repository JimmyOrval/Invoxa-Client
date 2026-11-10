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