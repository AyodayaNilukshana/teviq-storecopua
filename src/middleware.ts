import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// මේ Function එක හැම ලින්ක් එකකටම යද්දී සයිට් එක ලෝඩ් වෙන්න කලින් දුවනවා
export function middleware(req: NextRequest) {
  
  // 1. කස්ටමර් යන්න හදන ලින්ක් එක මොකක්ද කියලා අල්ලගන්නවා
  const path = req.nextUrl.pathname

  // 2. ආරක්ෂා කළ යුතු රහස් කලාප (Protected Routes)
  const isProtectedRoute = path.startsWith('/dashboard') || path.startsWith('/apps') || path.startsWith('/teviq-admin-desk')

  // 3. Supabase Auth Cookie එකක් තියෙනවද බලනවා (මෙයා ලොග් වෙලාද?)
  // Supabase එකෙන් ඉබේම හදන Cookie එකක් අල්ලගන්න සරලම ක්‍රමය
  const hasAuthCookie = req.cookies.getAll().some(cookie => cookie.name.includes('-auth-token'))

  // 4. තීන්දුව දෙනවා! (ලොග් වෙලා නැතුව රහස් කලාපෙකට යන්න හැදුවොත්)
  if (isProtectedRoute && !hasAuthCookie) {
    // කනෙන් අල්ලලා ලොගින් පිටුවට විසි කරනවා!
    const loginUrl = new URL('/login', req.url)
    
    // (Optional) ලොග් වුණාට පස්සේ ආපහු එන්න ඕන තැන මතක තියාගන්නවා
    loginUrl.searchParams.set('redirect_to', path) 
    
    return NextResponse.redirect(loginUrl)
  }

  // කිසි අවුලක් නැත්නම් යන්න දෙනවා
  return NextResponse.next()
}

// මේ Security එක දුවන්න ඕන මොන ලින්ක්ස් වලටද කියලා මෙතනින් කියනවා (Performance ඉතුරු කරගන්න)
export const config = {
  matcher: [
    '/dashboard/:path*', 
    '/apps/:path*', 
    '/teviq-admin-desk/:path*'
  ],
}