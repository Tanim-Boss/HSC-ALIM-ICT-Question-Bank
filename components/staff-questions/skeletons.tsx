/** Loading skeletons — same geometry as the real content so the layout never jumps. */

export function QuestionCardSkeleton() {
  return (
    <li aria-hidden="true" className="rounded-card border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 animate-pulse rounded-micro bg-canvas" />
            <div className="h-5 w-14 animate-pulse rounded-micro bg-canvas" />
            <div className="h-5 w-20 animate-pulse rounded-micro bg-canvas" />
            <div className="h-5 w-16 animate-pulse rounded-micro bg-canvas" />
          </div>
          <div className="h-4 w-3/4 max-w-md animate-pulse rounded-micro bg-canvas" />
          <div className="h-3 w-56 animate-pulse rounded-micro bg-canvas" />
        </div>
        <div className="h-11 w-28 animate-pulse rounded-control bg-canvas" />
      </div>
    </li>
  );
}

export function QuestionListSkeleton({ count = 5 }: { readonly count?: number }) {
  return (
    <ul className="space-y-3" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <QuestionCardSkeleton key={index} />
      ))}
    </ul>
  );
}

export function QuestionDetailSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded-micro bg-canvas" />
        <div className="flex gap-2">
          <div className="h-6 w-16 animate-pulse rounded-micro bg-canvas" />
          <div className="h-6 w-20 animate-pulse rounded-micro bg-canvas" />
          <div className="h-6 w-16 animate-pulse rounded-micro bg-canvas" />
        </div>
        <div className="h-8 w-64 animate-pulse rounded-micro bg-canvas" />
      </div>
      <div className="space-y-4 rounded-card border border-border bg-surface p-6">
        <div className="h-5 w-full animate-pulse rounded-micro bg-canvas" />
        <div className="h-5 w-5/6 animate-pulse rounded-micro bg-canvas" />
        <div className="h-5 w-2/3 animate-pulse rounded-micro bg-canvas" />
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {['a', 'b', 'c', 'd'].map((key) => (
            <div key={key} className="h-14 animate-pulse rounded-control bg-canvas" />
          ))}
        </div>
      </div>
    </div>
  );
}
