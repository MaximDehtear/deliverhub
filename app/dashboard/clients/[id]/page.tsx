import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft, Plus, FolderOpen, ExternalLink } from 'lucide-react'
import CopyButton from '@/components/CopyButton'

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  archived: 'bg-gray-100 text-gray-600',
  draft: 'bg-yellow-100 text-yellow-700',
}

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: client } = await supabase
    .from('clients')
    .select('id, name, email, portal_token, created_at')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!client) notFound()

  const { data: workspaces } = await supabase
    .from('workspaces')
    .select('id, name, status, description, created_at')
    .eq('client_id', client.id)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // Get file counts per workspace
  const workspaceIds = (workspaces ?? []).map((w) => w.id)
  const { data: fileCounts } = workspaceIds.length > 0
    ? await supabase
        .from('files')
        .select('workspace_id')
        .in('workspace_id', workspaceIds)
    : { data: [] }

  const fileCountMap: Record<string, number> = {}
  for (const f of fileCounts ?? []) {
    fileCountMap[f.workspace_id] = (fileCountMap[f.workspace_id] ?? 0) + 1
  }

  const portalUrl = `${process.env.NEXT_PUBLIC_APP_URL}/portal/${client.portal_token}`

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link
          href="/dashboard/clients"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to clients
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
            {client.email && (
              <p className="text-sm text-gray-500 mt-0.5">{client.email}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">Client since {formatDate(client.created_at)}</p>
          </div>

          {/* Portal link */}
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <span className="text-xs text-gray-500 max-w-[200px] truncate">{portalUrl}</span>
            <CopyButton text={portalUrl} label="Copy portal link" />
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-indigo-600 transition-colors"
              title="Open portal"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Workspaces */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Workspaces</h2>
        <Link
          href={`/dashboard/workspace/new?clientId=${client.id}`}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Workspace
        </Link>
      </div>

      {!workspaces || workspaces.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 px-6 py-12 text-center">
          <FolderOpen className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-400">No workspaces yet. Create one to start delivering work.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workspaces.map((ws) => (
            <Link
              key={ws.id}
              href={`/dashboard/workspace/${ws.id}`}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:border-indigo-300 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                  <FolderOpen className="w-4 h-4 text-indigo-600" />
                </div>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                    statusColors[ws.status] ?? 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {ws.status}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 text-sm mb-1">{ws.name}</h3>
              {ws.description && (
                <p className="text-xs text-gray-400 line-clamp-2 mb-3">{ws.description}</p>
              )}
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{fileCountMap[ws.id] ?? 0} file{(fileCountMap[ws.id] ?? 0) !== 1 ? 's' : ''}</span>
                <span>{formatDate(ws.created_at)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
