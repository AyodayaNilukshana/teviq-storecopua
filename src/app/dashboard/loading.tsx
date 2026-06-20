export default function DashboardLoading() {
  return (
    <div className="p-8 md:p-12 animate-pulse w-full">
      {/* Header Skeleton */}
      <div className="w-48 h-10 bg-gray-200 mb-3"></div>
      <div className="w-96 h-4 bg-gray-200 mb-12"></div>

      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((n) => (
          <div key={n} className="bg-white border border-gray-200 h-[280px] p-8 flex flex-col">
            <div className="w-14 h-14 bg-gray-200 mb-6"></div>
            <div className="w-3/4 h-6 bg-gray-200 mb-4"></div>
            <div className="w-full h-3 bg-gray-100 mb-2"></div>
            <div className="w-5/6 h-3 bg-gray-100 mb-auto"></div>
            <div className="w-1/3 h-8 bg-gray-200 mt-6"></div>
          </div>
        ))}
      </div>
    </div>
  )
}