import type { ReviewFlag } from '@/api/documents'

// RequiredFieldMissing is the one flag that gates Verify (§8); every other flag is advisory.
export function isBlocking(flag: ReviewFlag): boolean {
    return flag.code === 'RequiredFieldMissing'
}