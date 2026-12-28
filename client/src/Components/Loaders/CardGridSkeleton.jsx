const CardGridSkeleton = ({
  label,
  className,
  aspectClassName = "aspect-square",
  showCreator = false,
  count = 6,
}) => (
  <div
    role="status"
    aria-label={`Loading ${label}`}
    aria-busy="true"
    className={className}
  >
    <span className="sr-only">Loading {label}</span>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} aria-hidden="true" className="min-w-0">
        <div className={`${aspectClassName} animate-pulse rounded-lg bg-zinc-200`} />
        <div className="mt-3 flex items-center gap-3">
          {showCreator && (
            <span className="size-9 shrink-0 animate-pulse rounded-full bg-zinc-200" />
          )}
          <div className="min-w-0 flex-1 space-y-2">
            <span className="block h-4 w-3/4 animate-pulse rounded bg-zinc-200" />
            <span className="block h-3 w-1/2 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      </div>
    ))}
  </div>
)

export default CardGridSkeleton
