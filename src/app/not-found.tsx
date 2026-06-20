import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 text-black flex flex-col items-center justify-center px-6 font-sans selection:bg-yellow-400 selection:text-black">
      
      {/* 404 Content Container */}
      <div className="text-center max-w-lg bg-white border border-gray-200 p-12 shadow-sm">
        
        {/* Big 404 Number */}
        <div className="text-9xl font-extrabold tracking-tighter text-gray-100 mb-6 select-none">
          404
        </div>
        
        <h1 className="text-3xl font-bold tracking-tight mb-4">Application Not Found</h1>
        
        <p className="text-gray-500 mb-10 leading-relaxed text-sm">
          The page or application you are looking for does not exist. It might have been moved, or you might have mistyped the address.
        </p>
        
        {/* Navigation Buttons */}
        <div className="flex flex-col gap-3">
          <Link 
            href="/store" 
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 px-6 transition-colors text-sm text-center"
          >
            Browse App Store
          </Link>
          <Link 
            href="/dashboard" 
            className="w-full bg-white border border-gray-300 text-black hover:bg-gray-50 font-bold py-3 px-6 transition-colors text-sm text-center"
          >
            Return to Workspace
          </Link>
        </div>

      </div>

      {/* Branding Footer */}
      <div className="mt-12 text-sm font-bold text-gray-400 tracking-widest uppercase">
        Teviq.
      </div>

    </div>
  )
}