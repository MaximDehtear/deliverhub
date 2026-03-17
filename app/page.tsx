import Link from 'next/link'
import { ArrowRight, CheckCircle, FileText, Star, Upload, Users, Shield } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="font-bold text-xl text-indigo-600">DeliverHub</div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-gray-600 hover:text-gray-900 text-sm">Log in</Link>
          <Link href="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
            Start free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-block bg-indigo-50 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
          Built for freelancers
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Stop sharing work<br />
          <span className="text-indigo-600">through email chaos</span>
        </h1>
        <p className="text-xl text-gray-500 mb-8 max-w-2xl mx-auto">
          Give every client a beautiful, branded portal. They see their files, invoices,
          and project status — all in one place. You look like a pro.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/signup" className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition flex items-center gap-2">
            Start free — 30 days <ArrowRight size={20} />
          </Link>
          <p className="text-gray-400 text-sm">No credit card needed</p>
        </div>
      </section>

      {/* Social Proof */}
      <section className="bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-gray-500 text-sm mb-4">Freelancers save 1+ hour per week on client communication</p>
          <div className="flex items-center justify-center gap-1 text-yellow-400">
            {[...Array(5)].map((_, i) => <Star key={i} size={20} fill="currentColor" />)}
            <span className="text-gray-600 ml-2 text-sm">&ldquo;My clients finally know where their files are&rdquo; — Sarah, web designer</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Everything your clients need, one link away
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <Upload className="text-indigo-600" size={28} />,
              title: "Upload deliverables",
              desc: "Drag and drop any file. Your client gets notified instantly. No more 'did you get my email?'"
            },
            {
              icon: <CheckCircle className="text-green-600" size={28} />,
              title: "One-click approvals",
              desc: "Clients click Approve or Request Revision. You get notified. No back-and-forth emails needed."
            },
            {
              icon: <FileText className="text-blue-600" size={28} />,
              title: "Invoices & status",
              desc: "Show invoices and project status in the same portal. Clients always know what's owed."
            },
            {
              icon: <Users className="text-purple-600" size={28} />,
              title: "Branded for you",
              desc: "Your logo, your colors. Clients see YOUR brand, not some random SaaS company."
            },
            {
              icon: <Shield className="text-yellow-600" size={28} />,
              title: "Password protected",
              desc: "Optionally require a password. Each client gets their own secure private space."
            },
            {
              icon: <ArrowRight className="text-gray-600" size={28} />,
              title: "No app for clients",
              desc: "Clients just click a link. Nothing to install, no account needed. Zero friction."
            },
          ].map((f, i) => (
            <div key={i} className="p-6 border border-gray-100 rounded-xl hover:shadow-md transition">
              <div className="mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple pricing</h2>
          <p className="text-gray-500 mb-12">No surprises. Cancel anytime.</p>
          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-8">
              <div className="text-gray-500 font-medium mb-2">Starter</div>
              <div className="text-4xl font-bold text-gray-900 mb-1">$19<span className="text-lg font-normal text-gray-400">/mo</span></div>
              <p className="text-gray-400 text-sm mb-6">Up to 5 active clients</p>
              <ul className="text-left space-y-3 mb-8">
                {['5 client portals', 'Unlimited file uploads', 'Approval workflow', 'Invoice tracking', 'Your branding'].map(f => (
                  <li key={f} className="flex items-center gap-2 text-gray-600 text-sm">
                    <CheckCircle size={16} className="text-green-500 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="block w-full bg-gray-900 text-white text-center py-3 rounded-lg font-medium hover:bg-gray-700 transition">
                Start free trial
              </Link>
            </div>
            <div className="bg-indigo-600 border-2 border-indigo-600 rounded-2xl p-8 text-white">
              <div className="font-medium mb-2 text-indigo-200">Pro</div>
              <div className="text-4xl font-bold mb-1">$39<span className="text-lg font-normal text-indigo-300">/mo</span></div>
              <p className="text-indigo-300 text-sm mb-6">Unlimited clients</p>
              <ul className="text-left space-y-3 mb-8">
                {['Unlimited client portals', 'Unlimited file uploads', 'Approval workflow', 'Invoice tracking', 'Your branding', 'Password protection', '20GB storage'].map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle size={16} className="text-indigo-300 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="block w-full bg-white text-indigo-600 text-center py-3 rounded-lg font-medium hover:bg-indigo-50 transition">
                Start free trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to look like a pro?</h2>
        <p className="text-gray-500 mb-8">Join freelancers who stopped losing files in email threads.</p>
        <Link href="/signup" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition">
          Create your first client portal <ArrowRight size={20} />
        </Link>
        <p className="text-gray-400 text-sm mt-4">Free for 30 days. No credit card required.</p>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="font-bold text-indigo-600">DeliverHub</div>
          <p className="text-gray-400 text-sm">Made with care for freelancers everywhere.</p>
        </div>
      </footer>
    </div>
  )
}
