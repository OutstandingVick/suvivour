import { Skeleton } from "@/components/States";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading insights" className="space-y-4">
      <Skeleton className="mx-auto h-12 w-2/3 max-w-xl" />
      <Skeleton className="h-40 w-full rounded-3xl" />
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-72 w-full rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
