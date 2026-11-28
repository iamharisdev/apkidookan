export default function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <div className="flex items-center gap-1.5 text-xs text-stone-500" aria-label={`${rating.toFixed(1)} out of 5`}>
      <span className="relative inline-block leading-none tracking-tight">
        <span className="text-stone-300">★★★★★</span>
        <span className="absolute inset-0 overflow-hidden whitespace-nowrap text-amber-400" style={{ width: `${pct}%` }}>★★★★★</span>
      </span>
      <span className="font-semibold text-stone-700">{rating.toFixed(1)}</span>
      {reviews !== undefined && <span>({reviews})</span>}
    </div>
  );
}
