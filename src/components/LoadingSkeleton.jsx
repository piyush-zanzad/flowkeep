export default function LoadingSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="toon-panel flex h-48 animate-pulse flex-col justify-between rounded-2xl bg-[#fbf5e8]/95 p-4 dark:bg-[#1b2240]/95"
        >
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="h-5 w-20 rounded-full bg-[#efe3ca] dark:bg-[#262c47]" />
              <div className="h-5 w-12 rounded-lg bg-[#efe3ca] dark:bg-[#262c47]" />
            </div>
            <div className="h-5 w-3/4 rounded bg-[#efe3ca] dark:bg-[#262c47]" />
            <div className="mt-3 space-y-2">
              <div className="h-3 w-full rounded bg-[#efe3ca]/80 dark:bg-[#262c47]/80" />
              <div className="h-3 w-5/6 rounded bg-[#efe3ca]/80 dark:bg-[#262c47]/80" />
              <div className="h-3 w-2/3 rounded bg-[#efe3ca]/80 dark:bg-[#262c47]/80" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t-2 border-[#13172b]/10 pt-2.5 dark:border-white/10">
            <div className="h-4 w-28 rounded-full bg-[#efe3ca] dark:bg-[#262c47]" />
            <div className="h-3 w-12 rounded bg-[#efe3ca]/80 dark:bg-[#262c47]/80" />
          </div>
        </div>
      ))}
    </div>
  );
}
