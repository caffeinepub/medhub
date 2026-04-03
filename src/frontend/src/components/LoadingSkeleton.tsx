import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingSkeleton() {
  return (
    <Card className="rounded-xl overflow-hidden border border-border/60">
      <CardContent className="p-0">
        <div className="h-1.5 bg-gradient-to-r from-[#163E6C]/30 to-[#2F6FA8]/30" />
        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <Skeleton className="w-10 h-10 rounded-xl" />
            <Skeleton className="w-20 h-5 rounded-full" />
          </div>
          <Skeleton className="w-3/4 h-5 mb-1" />
          <Skeleton className="w-1/2 h-3 mb-3" />
          <Skeleton className="w-full h-3 mb-1.5" />
          <Skeleton className="w-4/5 h-3 mb-4" />
          <div className="flex items-center justify-between pt-3 border-t border-border/60">
            <Skeleton className="w-16 h-4" />
            <Skeleton className="w-24 h-7 rounded-md" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
