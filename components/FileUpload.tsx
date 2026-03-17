'use client'

import { useState, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, Loader2, CheckCircle, XCircle } from 'lucide-react'

type UploadedFile = {
  id: string
  name: string
  file_type: string | null
  file_size: number | null
  approval_status: string
  client_note: string | null
  storage_path: string
  created_at: string
}

type Props = {
  workspaceId: string
  userId: string
  onUploadComplete: (file: UploadedFile) => void
}

type UploadState = 'idle' | 'uploading' | 'success' | 'error'

export default function FileUpload({ workspaceId, userId, onUploadComplete }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadState, setUploadState] = useState<UploadState>('idle')
  const [progress, setProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [currentFileName, setCurrentFileName] = useState<string | null>(null)

  const uploadFile = useCallback(
    async (file: File) => {
      setUploadState('uploading')
      setProgress(0)
      setErrorMessage(null)
      setCurrentFileName(file.name)

      const supabase = createClient()
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const storagePath = `${userId}/${workspaceId}/${Date.now()}_${safeFileName}`

      // Simulate progress start
      setProgress(20)

      const { error: uploadError } = await supabase.storage
        .from('deliverables')
        .upload(storagePath, file, { upsert: false })

      if (uploadError) {
        setUploadState('error')
        setErrorMessage(uploadError.message)
        return
      }

      setProgress(70)

      const { data: inserted, error: dbError } = await supabase
        .from('files')
        .insert({
          workspace_id: workspaceId,
          user_id: userId,
          name: file.name,
          storage_path: storagePath,
          file_type: file.type || null,
          file_size: file.size,
          approval_status: 'pending',
        })
        .select('id, name, file_type, file_size, approval_status, client_note, storage_path, created_at')
        .single()

      if (dbError) {
        setUploadState('error')
        setErrorMessage(dbError.message)
        return
      }

      setProgress(100)
      setUploadState('success')
      onUploadComplete(inserted)

      setTimeout(() => {
        setUploadState('idle')
        setProgress(0)
        setCurrentFileName(null)
      }, 3000)
    },
    [workspaceId, userId, onUploadComplete]
  )

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) uploadFile(file)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
    // Reset input so the same file can be re-uploaded
    e.target.value = ''
  }

  return (
    <div>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => uploadState === 'idle' && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl px-6 py-8 text-center transition-colors ${
          uploadState === 'idle'
            ? isDragging
              ? 'border-indigo-400 bg-indigo-50 cursor-pointer'
              : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50 cursor-pointer'
            : 'border-gray-200 bg-gray-50 cursor-default'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          onChange={handleChange}
          className="hidden"
          disabled={uploadState !== 'idle'}
        />

        {uploadState === 'idle' && (
          <>
            <Upload className="w-7 h-7 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-700">
              {isDragging ? 'Drop file to upload' : 'Drag & drop or click to upload'}
            </p>
            <p className="text-xs text-gray-400 mt-1">Any file type up to 50 MB</p>
          </>
        )}

        {uploadState === 'uploading' && (
          <div className="space-y-3">
            <Loader2 className="w-7 h-7 text-indigo-600 animate-spin mx-auto" />
            <p className="text-sm font-medium text-gray-700">Uploading {currentFileName}…</p>
            <div className="w-full max-w-xs mx-auto bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-400">{progress}%</p>
          </div>
        )}

        {uploadState === 'success' && (
          <div className="space-y-2">
            <CheckCircle className="w-7 h-7 text-green-500 mx-auto" />
            <p className="text-sm font-medium text-green-700">{currentFileName} uploaded successfully</p>
          </div>
        )}

        {uploadState === 'error' && (
          <div className="space-y-2">
            <XCircle className="w-7 h-7 text-red-500 mx-auto" />
            <p className="text-sm font-medium text-red-700">Upload failed</p>
            <p className="text-xs text-red-500">{errorMessage}</p>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setUploadState('idle')
                setErrorMessage(null)
              }}
              className="text-xs text-indigo-600 hover:underline"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
