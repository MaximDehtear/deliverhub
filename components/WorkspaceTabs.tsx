'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import FileUpload from '@/components/FileUpload'
import { FileText, Receipt, Plus, CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react'

type FileRow = {
  id: string
  name: string
  file_type: string | null
  file_size: number | null
  approval_status: string
  client_note: string | null
  storage_path: string
  created_at: string
}

type InvoiceRow = {
  id: string
  title: string
  amount: number
  currency: string
  status: string
  due_date: string | null
  created_at: string
}

type Props = {
  workspaceId: string
  userId: string
  files: FileRow[]
  invoices: InvoiceRow[]
}

const approvalBadge: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-700', icon: Clock },
  approved: { label: 'Approved', className: 'bg-green-100 text-green-700', icon: CheckCircle },
  revision_requested: { label: 'Revision Requested', className: 'bg-red-100 text-red-700', icon: AlertCircle },
}

const invoiceStatusBadge: Record<string, string> = {
  unpaid: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount)
}

export default function WorkspaceTabs({ workspaceId, userId, files: initialFiles, invoices: initialInvoices }: Props) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'files' | 'invoices'>('files')
  const [files, setFiles] = useState<FileRow[]>(initialFiles)
  const [invoices] = useState<InvoiceRow[]>(initialInvoices)
  const [showInvoiceForm, setShowInvoiceForm] = useState(false)

  // Invoice form state
  const [invoiceTitle, setInvoiceTitle] = useState('')
  const [invoiceAmount, setInvoiceAmount] = useState('')
  const [invoiceCurrency, setInvoiceCurrency] = useState('USD')
  const [invoiceDueDate, setInvoiceDueDate] = useState('')
  const [invoiceLoading, setInvoiceLoading] = useState(false)
  const [invoiceError, setInvoiceError] = useState<string | null>(null)

  async function handleAddInvoice(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setInvoiceError(null)
    setInvoiceLoading(true)

    const supabase = createClient()
    const { error } = await supabase.from('invoices').insert({
      workspace_id: workspaceId,
      user_id: userId,
      title: invoiceTitle.trim(),
      amount: parseFloat(invoiceAmount),
      currency: invoiceCurrency,
      status: 'unpaid',
      due_date: invoiceDueDate || null,
    })

    if (error) {
      setInvoiceError(error.message)
      setInvoiceLoading(false)
      return
    }

    setShowInvoiceForm(false)
    setInvoiceTitle('')
    setInvoiceAmount('')
    setInvoiceDueDate('')
    setInvoiceLoading(false)
    router.refresh()
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit mb-6">
        <button
          onClick={() => setActiveTab('files')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'files'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          Files
          <span className="ml-1 text-xs bg-gray-200 text-gray-600 rounded-full px-1.5 py-0.5">
            {files.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('invoices')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'invoices'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Invoices
          <span className="ml-1 text-xs bg-gray-200 text-gray-600 rounded-full px-1.5 py-0.5">
            {invoices.length}
          </span>
        </button>
      </div>

      {/* Files tab */}
      {activeTab === 'files' && (
        <div className="space-y-4">
          <FileUpload
            workspaceId={workspaceId}
            userId={userId}
            onUploadComplete={(newFile) => setFiles((prev) => [newFile as FileRow, ...prev])}
          />

          {files.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 px-6 py-12 text-center">
              <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No files yet. Upload your first deliverable above.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">File</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Size</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Client Note</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Uploaded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {files.map((file) => {
                    const badge = approvalBadge[file.approval_status] ?? approvalBadge.pending
                    const BadgeIcon = badge.icon
                    return (
                      <tr key={file.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <p className="text-sm font-medium text-gray-900">{file.name}</p>
                          {file.file_type && (
                            <p className="text-xs text-gray-400">{file.file_type}</p>
                          )}
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-500">{formatBytes(file.file_size)}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${badge.className}`}>
                            <BadgeIcon className="w-3 h-3" />
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-500 max-w-xs truncate">
                          {file.client_note ?? <span className="text-gray-300">—</span>}
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-400">{formatDate(file.created_at)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Invoices tab */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowInvoiceForm((v) => !v)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Invoice
            </button>
          </div>

          {showInvoiceForm && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">New Invoice</h3>
              <form onSubmit={handleAddInvoice} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={invoiceTitle}
                    onChange={(e) => setInvoiceTitle(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Website Design — Phase 1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Amount</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="1500.00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Currency</label>
                  <select
                    value={invoiceCurrency}
                    onChange={(e) => setInvoiceCurrency(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="CAD">CAD</option>
                    <option value="AUD">AUD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={invoiceDueDate}
                    onChange={(e) => setInvoiceDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {invoiceError && (
                  <div className="col-span-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    <p className="text-sm text-red-600">{invoiceError}</p>
                  </div>
                )}

                <div className="col-span-2 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={invoiceLoading}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    {invoiceLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                    {invoiceLoading ? 'Saving…' : 'Save Invoice'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInvoiceForm(false)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {invoices.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 px-6 py-12 text-center">
              <Receipt className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No invoices yet. Add your first invoice above.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Title</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Amount</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3 text-sm font-medium text-gray-900">{inv.title}</td>
                      <td className="px-5 py-3 text-sm text-gray-700 font-medium">
                        {formatCurrency(inv.amount, inv.currency)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                            invoiceStatusBadge[inv.status] ?? 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-400">{formatDate(inv.due_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
