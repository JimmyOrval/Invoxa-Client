import { useMutation, useQueryClient } from '@tanstack/react-query'
import { uploadDocument, type DocumentType } from '@/api/documents'

export function useUploadDocument() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: { file: File; type: DocumentType }) =>
            uploadDocument(input.file, input.type),
        // The new document must show up in the list (R2.2 uses the ['documents'] key family).
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents'] }),
    })
}