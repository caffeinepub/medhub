import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Activity,
  ArrowLeft,
  Baby,
  Bone,
  Brain,
  ChevronRight,
  Droplets,
  Eye,
  Heart,
  Pill,
  ShieldCheck,
  Thermometer,
  Wind,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Medicine } from "../backend.d";
import LoadingSkeleton from "../components/LoadingSkeleton";
import MedicineCard from "../components/MedicineCard";
import { useActor } from "../hooks/useActor";

interface CategoryPageProps {
  initialCategory: string | null;
  onSelectCategory: (cat: string) => void;
  onViewMedicine: (id: bigint) => void;
}

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Antibiotics: ShieldCheck,
  Analgesics: Activity,
  Cardiovascular: Heart,
  Antipyretics: Thermometer,
  Antidiabetics: Droplets,
  Respiratory: Wind,
  Neurological: Brain,
  Ophthalmology: Eye,
  Orthopedics: Bone,
  Pediatrics: Baby,
  Vitamins: Zap,
  default: Pill,
};

const CATEGORY_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-cyan-500 to-blue-600",
  "from-lime-500 to-green-600",
  "from-fuchsia-500 to-pink-600",
];

export default function CategoryPage({
  initialCategory,
  onSelectCategory,
  onViewMedicine,
}: CategoryPageProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCat, setSelectedCat] = useState<string | null>(
    initialCategory,
  );
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [catCounts, setCatCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [loadingAll, setLoadingAll] = useState(true);
  const { actor, isFetching } = useActor();

  useEffect(() => {
    if (!actor || isFetching) return;
    const load = async () => {
      try {
        setLoadingAll(true);
        const [cats, allMeds] = await Promise.all([
          actor.getAllCategories(),
          actor.getAllMedicines(),
        ]);
        setCategories(cats);
        const counts: Record<string, number> = {};
        for (const m of allMeds) {
          counts[m.category] = (counts[m.category] || 0) + 1;
        }
        setCatCounts(counts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingAll(false);
      }
    };
    void load();
  }, [actor, isFetching]);

  useEffect(() => {
    if (!actor || !selectedCat) {
      setMedicines([]);
      return;
    }
    setLoading(true);
    actor
      .getMedicinesByCategory(selectedCat)
      .then(setMedicines)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedCat, actor]);

  const handleCategorySelect = (cat: string) => {
    setSelectedCat(cat);
    onSelectCategory(cat);
  };

  if (selectedCat) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Button
            data-ocid="category.back.button"
            variant="ghost"
            size="sm"
            onClick={() => setSelectedCat(null)}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> All Categories
          </Button>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
          <Badge className="bg-[#163E6C] text-white">{selectedCat}</Badge>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-foreground">{selectedCat}</h1>
          <span className="text-muted-foreground text-sm">
            {catCounts[selectedCat] ?? 0} medicines
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => (
              <LoadingSkeleton key={n} />
            ))}
          </div>
        ) : medicines.length > 0 ? (
          <div
            data-ocid="category.list"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {medicines.map((med, i) => (
              <MedicineCard
                key={med.id.toString()}
                medicine={med}
                onView={() => onViewMedicine(med.id)}
                index={i + 1}
              />
            ))}
          </div>
        ) : (
          <div
            data-ocid="category.empty_state"
            className="text-center py-24 text-muted-foreground"
          >
            <Pill className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No medicines found in this category.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">
          Browse by Category
        </h1>
        <p className="text-muted-foreground text-sm">
          Select a category to explore medicines
        </p>
      </div>

      {loadingAll ? (
        <div
          data-ocid="category.loading_state"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
        >
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"].map(
            (n) => (
              <div
                key={n}
                className="h-36 bg-border/50 rounded-xl animate-pulse"
              />
            ),
          )}
        </div>
      ) : (
        <div
          data-ocid="category.list"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
        >
          {categories.map((cat, i) => {
            const IconComp = CATEGORY_ICONS[cat] ?? CATEGORY_ICONS.default;
            const gradient = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
            return (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04, duration: 0.25 }}
              >
                <Card
                  data-ocid={`category.item.${i + 1}`}
                  className="group cursor-pointer border-border/60 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-1 rounded-xl overflow-hidden"
                  onClick={() => handleCategorySelect(cat)}
                >
                  <CardContent className="p-0">
                    <div
                      className={`h-20 bg-gradient-to-br ${gradient} flex items-center justify-center`}
                    >
                      <IconComp className="w-8 h-8 text-white" />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-foreground text-sm group-hover:text-[#2F6FA8] transition-colors">
                        {cat}
                      </h3>
                      <p className="text-muted-foreground text-xs mt-0.5">
                        {catCounts[cat] ?? 0} medicines
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
