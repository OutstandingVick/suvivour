import { Skeleton } from "@/components/States";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading market" className="space-y-6">
      <Skeleton className="h-10 w-3/4" />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    </div>
  );
}
