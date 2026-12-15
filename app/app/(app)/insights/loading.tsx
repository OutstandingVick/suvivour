import { Skeleton } from "@/components/States";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading pools" className="space-y-6">
      <Skeleton className="h-10 w-2/3" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <Skeleton className="h-20 w-full rounded-3xl" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-[420px] w-full rounded-3xl" />
        <Skeleton className="h-[420px] w-full rounded-3xl" />
      </div>
      <Skeleton className="h-[480px] w-full rounded-3xl" />
    </div>
  );
}
