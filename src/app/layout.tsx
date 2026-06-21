import './globals.css'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

// 🚀 මෙන්න මේක තමයි Viral Marketing Metadata එක
export const metadata = {
  metadataBase: new URL('https://teviq.store'), // ඉස්සරහට ඔයාගේ ඩොමේන් එක ගත්තම මේක දාන්න (දැනට මෙහෙම තිබ්බට කමක් නෑ)
  title: {
    default: 'Teviq | Enterprise Automation Workspace',
    template: '%s | Teviq'
  },
  description: 'Deploy powerful, AI-driven bots to automate your workflow. Supercharge your freelance and B2B acquisition with Teviq Store.',
  openGraph: {
    title: 'Teviq Workspace | Premium Applications',
    description: 'Deploy powerful, AI-driven bots to automate your workflow.',
    url: 'https://teviq.store',
    siteName: 'Teviq',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Teviq Workspace | Premium Applications',
    description: 'Deploy powerful, AI-driven bots to automate your workflow.',
    creator: '@teviqhq', // ඔයාගේ Twitter එකක් තියෙනවා නම් දාන්න
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Toaster 
          position="top-center"
          toastOptions={{
            style: {
              background: '#000',
              color: '#fff',
              borderRadius: '0px',
              fontSize: '14px',
              fontWeight: 'bold',
              border: '1px solid #333'
            },
            success: {
              iconTheme: { primary: '#facc15', secondary: '#000' },
            },
          }}
        />
        {children}
      </body>
    </html>
  )
}