export default function CoinLoading() {
  return (
    <main className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-dark-surface rounded w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-dark-surface rounded-lg" />
          ))}
        </div>
        <div className="h-[300px] bg-dark-surface rounded-lg" />
        <div className="h-[300px] bg-dark-surface rounded-lg" />
        <div className="h-[200px] bg-dark-surface rounded-lg" />
      </div>
    </main>
  );
}
