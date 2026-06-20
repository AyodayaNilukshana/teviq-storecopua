import Link from 'next/link'

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-white text-black py-16 px-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="text-sm font-bold text-gray-500 hover:text-black mb-10 inline-block transition-colors">
          ← Back to Home
        </Link>
        
        <h1 className="text-4xl font-extrabold mb-4 tracking-tight">Terms of Service</h1>
        <p className="text-gray-500 mb-10 text-sm">Last updated: {new Date().toLocaleDateString()}</p>
        
        <div className="space-y-8 text-gray-700 leading-relaxed">
          <section>
            <p>Welcome to Teviq. By accessing our website and using our applications, you agree to be bound by these Terms of Service and all applicable laws and regulations.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">1. Use License</h2>
            <p>Upon purchasing a subscription from the Teviq App Store, we grant you a personal, non-exclusive, non-transferable license to use the specific software tools accessed through your Workspace. You may not:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Modify, copy, or reverse engineer the software.</li>
              <li>Share your workspace credentials with unauthorized third parties.</li>
              <li>Use the tools for any illegal or unauthorized purpose.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">2. Subscriptions and Billing</h2>
            <p>Our applications are billed on a subscription basis. You will be billed in advance on a recurring schedule. You can cancel your subscription at any time through the Billing section in your Workspace or via the receipt email provided by our payment processor (Gumroad).</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">3. Disclaimer</h2>
            <p>The materials and tools on Teviq are provided on an 'as is' basis. Teviq makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-black mb-4">4. Limitations</h2>
            <p>In no event shall Teviq or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the applications on Teviq's website.</p>
          </section>
        </div>
      </div>
    </div>
  )
}