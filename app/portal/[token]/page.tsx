import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ApprovalButtons from '@/components/ApprovalButtons'
import PortalPasswordGate from '@/components/PortalPasswordGate'
import { FileText, Receipt, CheckCircle, Clock, AlertCircle } from 'lucide-react'

type FileRow = {
  id: string
  name: string
  file_type: string | null
  file_size: number | null
  approval_status: string
  client_note: string | null
  storage_path: string
}

type InvoiceRow = {
  id: string
  title: string
  amount: number
  currency: string
  status: string
  due_date: string | null
}

type WorkspaceRow = {
  id: string
  name: string
  description: string | null
  status: string
  files: FileRow[]
  invoices: InvoiceRow[]
}

const approvalBadge: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  pending: { label: 'Pending review', className: 'bg-yellow-100 text-yellow-700', icon: Clock },
  approved: { label: 'Approved', className: 'bg-green-100 text-green-700', icon: CheckCircle },
  revision_requested: { label: 'Revision Requested', className: 'bg-red-100 text-red-700', icon: AlertCircle },
}

const invoiceStatusBadge: Record<string, string> = {
  unpaid: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount)
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default async function PortalPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ pw?: string }>
}) {
  const { token } = await params
  const { pw } = await searchParams

  const supabase = await createClient()

  // Fetch client by portal_token
  const { data: client } = await supabase
    .from('clients')
    .select('id, name, email, portal_token, portal_password, user_id')
    .eq('portal_token', token)
    .single()

  if (!client) notFound()

  // Fetch freelancer profile for branding
  const { data: profile } = await supabase
    .from('profiles')
    .select('business_name, logo_url, primary_color')
    .eq('id', client.user_id)
    .single()

  const brandColor = profile?.primary_color ?? '#4f46e5'
  const businessName = profile?.business_name ?? 'Your Freelancer'
  const logoUrl = profile?.logo_url ?? null

  // Check password gate
  const passwordRequired = !!client.portal_password
  const passwordVerified = !passwordRequired || pw === client.portal_password

  if (!passwordVerified) {
    return (
      <PortalPasswordGate
        token={token}
        brandColor={brandColor}
        businessName={businessName}
        logoUrl={logoUrl}
        invalid={pw !== undefined}
      />
    )
  }

  // Fetch all workspaces for this client
  const { data: rawWorkspaces } = await supabase
    .from('workspaces')
    .select('id, name, description, status')
    .eq('client_id', client.id)
    .order('created_at', { ascending: false })

  const workspaceIds = (rawWorkspaces ?? []).map((w) => w.id)

  const [{ data: allFiles }, { data: allInvoices }] = workspaceIds.length > 0
    ? await Promise.all([
        supabase
          .from('files')
          .select('id, name, file_type, file_size, approval_status, client_note, storage_path, workspace_id')
          .in('workspace_id', workspaceIds),
        supabase
          .from('invoices')
          .select('id, title, amount, currency, status, due_date, workspace_id')
          .in('workspace_id', workspaceIds),
      ])
    : [{ data: [] }, { data: [] }]

  const workspaces: WorkspaceRow[] = (rawWorkspaces ?? []).map((ws) => ({
    ...ws,
    files: (allFiles ?? []).filter((f) => (f as { workspace_id: string }).workspace_id === ws.id),
    invoices: (allInvoices ?? []).filter((inv) => (inv as { workspace_id: string }).workspace_id === ws.id),
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header
        className="text-white py-5 px-6 shadow-sm"
        style={{ backgroundColor: brandColor }}
      >
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          {logoUrl ? (
            <img src={logoUrl} alt={businessName} className="h-10 w-auto object-contain" />
          ) : (
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold text-lg uppercase">
              {businessName[0]}
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold">{businessName}</h1>
            <p className="text-white/70 text-sm">Client Portal for {client.name}</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {workspaces.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 px-6 py-16 text-center">
            <p className="text-gray-400 text-sm">No workspaces have been shared with you yet.</p>
          </div>
        ) : (
          workspaces.map((ws) => (
            <div key={ws.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Workspace header */}
              <div
                className="px-6 py-4 border-b border-gray-100 flex items-center justify-between"
                style={{ borderLeftColor: brandColor, borderLeftWidth: 4 }}
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{ws.name}</h2>
                  {ws.description && (
                    <p className="text-sm text-gray-500 mt-0.5">{ws.description}</p>
                  )}
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 capitalize">
                  {ws.status}
                </span>
              </div>

              {/* Files */}
              {ws.files.length > 0 && (
                <div className="px-6 py-4">
                  <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                    <FileText className="w-4 h-4" style={{ color: brandColor }} />
                    Deliverables
                  </h3>
                  <div className="space-y-3">
                    {ws.files.map((file) => {
                      const badge = approvalBadge[file.approval_status] ?? approvalBadge.pending
                      const BadgeIcon = badge.icon
                      return (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${badge.className}`}
                              >
                                <BadgeIcon className="w-3 h-3" />
                                {badge.label}
                              </span>
                              {file.file_size && (
                                <span className="text-xs text-gray-400">{formatBytes(file.file_size)}</span>
                              )}
                            </div>
                            {file.client_note && (
                              <p className="text-xs text-gray-500 mt-1 italic">"{file.client_note}"</p>
                            )}
                          </div>
                          <div className="ml-4 flex-shrink-0">
                            <ApprovalButtons
                              fileId={file.id}
                              workspaceId={ws.id}
                              currentStatus={file.approval_status}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Invoices */}
              {ws.invoices.length > 0 && (
                <div className="px-6 py-4 border-t border-gray-50">
                  <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                    <Receipt className="w-4 h-4" style={{ color: brandColor }} />
                    Invoices
                  </h3>
                  <div className="space-y-2">
                    {ws.invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">{inv.title}</p>
                          {inv.due_date && (
                            <p className="text-xs text-gray-400 mt-0.5">Due {formatDate(inv.due_date)}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-gray-900">
                            {formatCurrency(inv.amount, inv.currency)}
                          </span>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                              invoiceStatusBadge[inv.status] ?? 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {ws.files.length === 0 && ws.invoices.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-gray-400">
                  Nothing shared in this workspace yet.
                </div>
              )}
            </div>
          ))
        )}
      </main>

      <footer className="mt-12 py-6 text-center text-xs text-gray-400">
        Powered by DeliverHub
      </footer>
    </div>
  )
}
