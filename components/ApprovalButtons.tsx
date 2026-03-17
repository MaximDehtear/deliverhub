'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, RotateCcw, Loader2 } from 'lucide-react'

type Props = {
  fileId: string
  workspaceId: string
  currentStatus: string
}

export default function ApprovalButtons({ fileId, workspaceId, currentStatus }: Props) {
  const router = useRouter()
  const [status, setStatus] = useState(currentStatus)
  const [loading, setLoading] = useState<'approve' | 'revision' | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function updateStatus(newStatus: 'approved' | 'revision_requested') {
    setLoading(newStatus === 'approved' ? 'approve' : 'revision')
    setMessage(null)

    const supabase = createClient()

    const { error: updateError } = await supabase
      .from('files')
      .update({ approval_status: newStatus })
      .eq('id', fileId)

    if (updateError) {
      setMessage(`Error: ${updateError.message}`)
      setLoading(null)
      return
    }

    // Log activity
    const activityDescription =
      newStatus === 'approved'
        ? 'Client approved a file'
        : 'Client requested revisions on a file'

    await supabase.from('activity').insert({
      workspace_id: workspaceId,
      event_type: newStatus === 'approved' ? 'file_approved' : 'revision_requested',
      description: activityDescription,
    })

    setStatus(newStatus)
    setLoading(null)
    setMessage(newStatus === 'approved' ? 'Approved!' : 'Revision requested.')
    router.refresh()
  }

  if (status === 'approved') {
    return (
      <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
        <CheckCircle className="w-4 h-4" />
        Approved
      </div>
    )
  }

  if (status === 'revision_requested') {
    return (
      <div className="flex items-center gap-1.5 text-orange-600 text-sm font-medium">
        <RotateCcw className="w-4 h-4" />
        Revision Requested
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <button
          onClick={() => updateStatus('approved')}
          disabled={loading !== null}
          className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
        >
          {loading === 'approve' ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <CheckCircle className="w-3 h-3" />
          )}
          Approve
        </button>

        <button
          onClick={() => updateStatus('revision_requested')}
          disabled={loading !== null}
          className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
        >
          {loading === 'revision' ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <RotateCcw className="w-3 h-3" />
          )}
          Request Revision
        </button>
      </div>

      {message && (
        <p className="text-xs text-gray-500">{message}</p>
      )}
    </div>
  )
}
