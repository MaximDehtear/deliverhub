'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'

type Props = {
  token: string
  brandColor: string
  businessName: string
  logoUrl: string | null
  invalid: boolean
}

export default function PortalPasswordGate({ token, brandColor, businessName, logoUrl, invalid }: Props) {
  const router = useRouter()
  const [password, setPassword] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    router.push(`/portal/${token}?pw=${encodeURIComponent(password)}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="text-white py-5 px-6 shadow-sm" style={{ backgroundColor: brandColor }}>
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          {logoUrl ? (
            <img src={logoUrl} alt={businessName} className="h-10 w-auto object-contain" />
          ) : (
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold text-lg uppercase">
              {businessName[0]}
            </div>
          )}
          <h1 className="text-xl font-bold">{businessName}</h1>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 w-full max-w-sm">
          <div className="flex flex-col items-center mb-6">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
              style={{ backgroundColor: `${brandColor}20` }}
            >
              <Lock className="w-5 h-5" style={{ color: brandColor }} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Protected Portal</h2>
            <p className="text-sm text-gray-500 mt-1 text-center">
              Enter the password provided by your freelancer to access this portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent"
                style={{ '--tw-ring-color': brandColor } as React.CSSProperties}
                placeholder="Enter portal password"
              />
            </div>

            {invalid && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <p className="text-sm text-red-600">Incorrect password. Please try again.</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-opacity hover:opacity-90 focus:outline-none"
              style={{ backgroundColor: brandColor }}
            >
              Access Portal
            </button>
          </form>
        </div>
      </div>

      <footer className="py-4 text-center text-xs text-gray-400">
        Powered by DeliverHub
      </footer>
    </div>
  )
}
