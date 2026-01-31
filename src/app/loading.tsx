import { SkeletonCard, SkeletonTable } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>

      {/* Main Table */}
      <div className="space-y-4">
        <div className="h-8 w-48 rounded bg-dark-elevated animate-pulse"></div>
        <SkeletonTable rows={8} />
      </div>
    </div>
  );
}
