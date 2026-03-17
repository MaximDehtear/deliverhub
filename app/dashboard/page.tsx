import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Users, FolderOpen, Clock, FileText } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [
    { count: clientsCount },
    { count: workspacesCount },
    { count: pendingCount },
    { count: unpaidCount },
    { data: recentActivity },
  ] = await Promise.all([
    supabase
      .from('clients')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id),
    supabase
      .from('workspaces')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id),
    supabase
      .from('files')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('approval_status', 'pending'),
    supabase
      .from('invoices')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'unpaid'),
    supabase
      .from('activity')
      .select('id, event_type, description, created_at, workspace_id')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const stats = [
    {
      label: 'Total Clients',
      value: clientsCount ?? 0,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Workspaces',
      value: workspacesCount ?? 0,
      icon: FolderOpen,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Pending Approvals',
      value: pendingCount ?? 0,
      icon: Clock,
      color: 'bg-yellow-50 text-yellow-600',
    },
    {
      label: 'Unpaid Invoices',
      value: unpaidCount ?? 0,
      icon: FileText,
      color: 'bg-red-50 text-red-600',
    },
  ]

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Here&apos;s what&apos;s happening with your projects.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
        </div>

        {!recentActivity || recentActivity.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No activity yet. Start by adding a client.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {recentActivity.map((item) => (
              <li key={item.id} className="px-6 py-3 flex items-start gap-3">
                <div className="mt-0.5 w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{item.description}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(item.created_at)}</p>
                </div>
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full capitalize whitespace-nowrap">
                  {item.event_type.replace(/_/g, ' ')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
