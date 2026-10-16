import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="grid min-h-dvh md:grid-cols-[16rem_1fr]" id="main" aria-busy="true">
      <p className="sr-only">Loading the desk.</p>
      <div className="hidden gap-3 border-r p-4 md:grid">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="mt-auto h-8 w-full" />
      </div>
      <div className="grid content-start gap-4 p-4 md:p-6">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-64" />
        <Skeleton className="h-48" />
      </div>
    </main>
  );
}
