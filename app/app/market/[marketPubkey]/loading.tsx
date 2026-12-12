import { Skeleton } from "@/components/States";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading market" className="space-y-5">
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-44 shrink-0 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-9 w-2/3" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <Skeleton className="h-28 w-full rounded-3xl" />
          <Skeleton className="h-[420px] w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-[560px] w-full rounded-3xl" />
      </div>
    </div>
  );
}
