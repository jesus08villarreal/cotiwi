import { Skeleton } from "@/components/ui/skeleton"

export default function AppLoading() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-11 w-36 rounded-lg" />
      </div>
      <Skeleton className="h-11 w-full rounded-lg sm:max-w-sm" />
      <div className="space-y-3 md:hidden">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
      <Skeleton className="hidden h-64 w-full rounded-2xl md:block" />
    </div>
  )
}
