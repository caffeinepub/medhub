import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  FlaskConical,
  GitCompare,
  IndianRupee,
  Pill,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Medicine } from "../backend.d";
import { useActor } from "../hooks/useActor";

interface MedicineDetailPageProps {
  medicineId: bigint;
  onBack: () => void;
  onSearch: (query: string) => void;
  compareList: bigint[];
  onAddToCompare: (id: bigint) => void;
  onRemoveFromCompare: (id: bigint) => void;
  onViewCompare: () => void;
}

const DETAIL_TABS = [
  { value: "overview", label: "Overview" },
  { value: "uses", label: "Uses" },
  { value: "side-effects", label: "Side Effects" },
  { value: "composition", label: "Composition" },
  { value: "substitutes", label: "Substitutes" },
  { value: "precautions", label: "Precautions" },
];

export default function MedicineDetailPage({
  medicineId,
  onBack,
  onSearch,
  compareList,
  onAddToCompare,
  onRemoveFromCompare,
  onViewCompare,
}: MedicineDetailPageProps) {
  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { actor, isFetching } = useActor();

  useEffect(() => {
    if (!actor || isFetching) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const med = await actor.getMedicine(medicineId);
        setMedicine(med);
      } catch (err) {
        console.error(err);
        setError("Failed to load medicine details.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [actor, isFetching, medicineId]);

  const isInCompare = compareList.some((id) => id === medicineId);

  const handleCompareToggle = () => {
    if (isInCompare) {
      onRemoveFromCompare(medicineId);
      toast.info("Removed from comparison");
    } else if (compareList.length >= 3) {
      toast.error("You can compare up to 3 medicines at once");
    } else {
      onAddToCompare(medicineId);
      toast.success("Added to comparison");
    }
  };

  if (loading) {
    return (
      <div data-ocid="detail.loading_state">
        <div className="bg-gradient-to-r from-[#163E6C] to-[#2D5A8F] h-48" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="w-64 h-8 mb-4" />
          <Skeleton className="w-full h-64" />
        </div>
      </div>
    );
  }

  if (error || !medicine) {
    return (
      <div
        data-ocid="detail.error_state"
        className="max-w-5xl mx-auto px-4 py-16 text-center"
      >
        <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-destructive" />
        <p className="text-foreground font-semibold">
          {error || "Medicine not found"}
        </p>
        <Button onClick={onBack} variant="outline" className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-background">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#163E6C] to-[#2D5A8F] py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            data-ocid="detail.back.button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-white/70 hover:text-white hover:bg-white/10 mb-5 -ml-2"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col md:flex-row md:items-start md:justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Pill className="w-6 h-6 text-white" />
              </div>
              <div>
                <Badge className="bg-white/15 text-white/90 border-white/20 mb-2 text-xs">
                  {medicine.category}
                </Badge>
                <h1 className="text-2xl md:text-3xl font-bold text-white">
                  {medicine.name}
                </h1>
                <p className="text-white/70 text-sm mt-1">{medicine.brand}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-center">
                <p className="text-white/60 text-xs mb-0.5">MRP</p>
                <div className="flex items-center gap-0.5 text-white font-bold text-xl">
                  <IndianRupee className="w-4 h-4" />
                  {medicine.mrp.toFixed(2)}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  data-ocid="detail.compare.toggle"
                  size="sm"
                  onClick={handleCompareToggle}
                  className={`text-xs ${
                    isInCompare
                      ? "bg-white text-[#163E6C] hover:bg-white/90"
                      : "bg-[#2F6FA8] hover:bg-[#2F6FA8]/90 text-white"
                  }`}
                >
                  {isInCompare ? (
                    <>
                      <RotateCcw className="w-3 h-3 mr-1" /> Remove
                    </>
                  ) : (
                    <>
                      <GitCompare className="w-3 h-3 mr-1" /> Compare
                    </>
                  )}
                </Button>
                {isInCompare && (
                  <Button
                    data-ocid="detail.view_compare.button"
                    size="sm"
                    variant="outline"
                    onClick={onViewCompare}
                    className="text-xs text-white border-white/30 hover:bg-white/10 hover:text-white bg-transparent"
                  >
                    View Compare
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview">
          <TabsList className="bg-white border border-border shadow-xs rounded-xl mb-6 p-1 w-full flex-wrap h-auto gap-1">
            {DETAIL_TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                data-ocid={`detail.${tab.value.replace("-", "_")}.tab`}
                className="text-xs capitalize data-[state=active]:bg-[#163E6C] data-[state=active]:text-white rounded-lg"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-border/60 shadow-card rounded-xl">
                <CardContent className="p-6">
                  <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Pill className="w-4 h-4 text-[#2F6FA8]" /> Description
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {medicine.description}
                  </p>
                </CardContent>
              </Card>
              <Card className="border-border/60 shadow-card rounded-xl">
                <CardContent className="p-6">
                  <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#2F6FA8]" />{" "}
                    Manufacturer
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    {medicine.manufacturer}
                  </p>
                  <h2 className="font-semibold text-foreground mb-2">Dosage</h2>
                  <p className="text-sm text-muted-foreground">
                    {medicine.dosage}
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Uses */}
          <TabsContent value="uses">
            <Card className="border-border/60 shadow-card rounded-xl">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />{" "}
                  Therapeutic Uses
                </h2>
                {medicine.uses.length > 0 ? (
                  <ul className="space-y-2">
                    {medicine.uses.map((use, i) => (
                      <li
                        key={use}
                        className="flex items-start gap-3 text-sm text-muted-foreground"
                      >
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        {use}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No uses listed.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Side Effects */}
          <TabsContent value="side-effects">
            <Card className="border-border/60 shadow-card rounded-xl">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Side
                  Effects
                </h2>
                {medicine.sideEffects.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {medicine.sideEffects.map((effect) => (
                      <Badge
                        key={effect}
                        variant="outline"
                        className="bg-amber-50 text-amber-700 border-amber-200 text-xs py-1 px-3"
                      >
                        {effect}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No side effects listed.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Composition */}
          <TabsContent value="composition">
            <Card className="border-border/60 shadow-card rounded-xl">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-[#2F6FA8]" /> Chemical
                  Composition
                </h2>
                {medicine.chemicalComposition.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {medicine.chemicalComposition.map((chem) => (
                      <div
                        key={chem}
                        className="flex items-center gap-3 bg-[#F2F5F8] rounded-lg px-4 py-3"
                      >
                        <div className="w-2 h-2 rounded-full bg-[#2F6FA8] shrink-0" />
                        <span className="text-sm text-foreground font-medium">
                          {chem}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No composition data.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Substitutes */}
          <TabsContent value="substitutes">
            <Card className="border-border/60 shadow-card rounded-xl">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-2">
                  Alternative Medicines
                </h2>
                <p className="text-xs text-muted-foreground mb-5">
                  Consult your doctor before switching to any substitute
                  medicine.
                </p>
                {medicine.substitutes.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {medicine.substitutes.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        data-ocid="detail.substitute.button"
                        onClick={() => onSearch(sub)}
                        className="px-4 py-2 bg-[#F2F5F8] border border-[#2F6FA8]/20 rounded-lg text-sm text-[#2F6FA8] hover:bg-[#163E6C] hover:text-white transition-colors font-medium"
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No substitutes listed.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Precautions */}
          <TabsContent value="precautions">
            <Card className="border-border/60 shadow-card rounded-xl">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-500" /> Precautions
                  &amp; Warnings
                </h2>
                {medicine.precautions.length > 0 ? (
                  <ul className="space-y-3">
                    {medicine.precautions.map((prec) => (
                      <li
                        key={prec}
                        className="flex items-start gap-3 text-sm text-muted-foreground"
                      >
                        <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        {prec}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No precautions listed.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
