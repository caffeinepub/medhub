import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, IndianRupee, Pill } from "lucide-react";
import type { Medicine } from "../backend.d";

interface MedicineCardProps {
  medicine: Medicine;
  onView: () => void;
  index?: number;
}

export default function MedicineCard({
  medicine,
  onView,
  index = 1,
}: MedicineCardProps) {
  return (
    <Card
      data-ocid={`medicine.item.${index}`}
      className="group bg-card border border-border/60 shadow-card hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 cursor-pointer rounded-xl overflow-hidden"
      onClick={onView}
    >
      <CardContent className="p-0">
        {/* Color bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#163E6C] to-[#2F6FA8]" />

        <div className="p-5">
          {/* Icon + category */}
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#163E6C]/10 flex items-center justify-center">
              <Pill className="w-5 h-5 text-[#163E6C]" />
            </div>
            <Badge
              variant="secondary"
              className="text-xs bg-[#F2F5F8] text-[#2F6FA8] border border-[#2F6FA8]/20 font-medium"
            >
              {medicine.category}
            </Badge>
          </div>

          {/* Name & brand */}
          <h3 className="font-semibold text-foreground text-base leading-snug mb-0.5 group-hover:text-[#2F6FA8] transition-colors">
            {medicine.name}
          </h3>
          <p className="text-muted-foreground text-xs mb-3">{medicine.brand}</p>

          {/* Uses */}
          {medicine.uses.length > 0 && (
            <ul className="space-y-1 mb-4">
              {medicine.uses.slice(0, 2).map((use) => (
                <li
                  key={use}
                  className="text-xs text-muted-foreground flex items-start gap-1.5"
                >
                  <span className="w-1 h-1 rounded-full bg-[#2F6FA8] mt-1.5 shrink-0" />
                  {use}
                </li>
              ))}
            </ul>
          )}

          {/* MRP + CTA */}
          <div className="flex items-center justify-between pt-3 border-t border-border/60">
            <div className="flex items-center gap-0.5 text-[#163E6C] font-semibold">
              <IndianRupee className="w-3.5 h-3.5" />
              <span className="text-sm">{medicine.mrp.toFixed(2)}</span>
            </div>
            <Button
              data-ocid={`medicine.view.button.${index}`}
              size="sm"
              className="h-7 px-3 text-xs bg-[#163E6C] hover:bg-[#2D5A8F] text-white"
              onClick={(e) => {
                e.stopPropagation();
                onView();
              }}
            >
              View Details <ChevronRight className="w-3 h-3 ml-0.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
