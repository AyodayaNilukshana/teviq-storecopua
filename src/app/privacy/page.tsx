import Link from 'next/link'

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white text-black py-16 px-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="text-sm font-bold text-gray-500 hover:text-black mb-10 inline-block transition-colors">
          ← Back to Home
        </Link>
        
        <h1 className="text-4xl font-extrabold mb-4 tracking-tight">Privacy Policy</h1>
        <p className="text-gray-500 mb-10 text-sm">Last updated: {new Date().toLocaleDateString()}</p>
        
        <div className="space-y-8 text-gray-700 leading-relaxed">
          <section>
            <p>At Teviq, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your personal information when you use our website and App Store.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">1. Information We Collect</h2>
            <p>We collect information you provide directly to us, such as your name and email address when you create a Teviq workspace account, subscribe to an application, or contact our support team. We also collect transaction data through our secure payment partner (Gumroad).</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Provide, maintain, and improve our automation tools.</li>
              <li>Process your transactions and manage your active subscriptions.</li>
              <li>Send you technical notices, security alerts, and administrative messages.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">3. Data Security</h2>
            <p>We implement appropriate technical and organizational security measures to protect your personal information against accidental or unlawful destruction, loss, alteration, or unauthorized disclosure.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">4. Contact Us</h2>
            <p>If you have any questions or concerns about this Privacy Policy, please contact our support team via your Workspace dashboard.</p>
          </section>
        </div>
      </div>
    </div>
  )
}