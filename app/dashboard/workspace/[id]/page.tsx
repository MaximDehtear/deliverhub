import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft, Plus } from 'lucide-react'
import WorkspaceTabs from '@/components/WorkspaceTabs'

export default async function WorkspaceDetailPage({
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

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, name, description, status, client_id')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!workspace) notFound()

  const { data: clientData } = await supabase
    .from('clients')
    .select('id, name')
    .eq('id', workspace.client_id)
    .single()

  const [{ data: files }, { data: invoices }] = await Promise.all([
    supabase
      .from('files')
      .select('id, name, file_type, file_size, approval_status, client_note, storage_path, created_at')
      .eq('workspace_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('invoices')
      .select('id, title, amount, currency, status, due_date, created_at')
      .eq('workspace_id', id)
      .order('created_at', { ascending: false }),
  ])

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    archived: 'bg-gray-100 text-gray-600',
    draft: 'bg-yellow-100 text-yellow-700',
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href={`/dashboard/clients/${workspace.client_id}`}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {clientData?.name ?? 'client'}
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{workspace.name}</h1>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                  statusColors[workspace.status] ?? 'bg-gray-100 text-gray-600'
                }`}
              >
                {workspace.status}
              </span>
            </div>
            {clientData && (
              <p className="text-sm text-gray-500">
                Client:{' '}
                <Link
                  href={`/dashboard/clients/${clientData.id}`}
                  className="text-indigo-600 hover:underline"
                >
                  {clientData.name}
                </Link>
              </p>
            )}
            {workspace.description && (
              <p className="text-sm text-gray-400 mt-1">{workspace.description}</p>
            )}
          </div>
        </div>
      </div>

      <WorkspaceTabs
        workspaceId={id}
        userId={user.id}
        files={files ?? []}
        invoices={invoices ?? []}
      />
    </div>
  )
}
