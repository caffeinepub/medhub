import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertTriangle,
  Beaker,
  BookOpen,
  ChevronRight,
  Search,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Medicine } from "../backend.d";
import LoadingSkeleton from "../components/LoadingSkeleton";
import MedicineCard from "../components/MedicineCard";
import { useActor } from "../hooks/useActor";

interface HomePageProps {
  onSearch: (query: string) => void;
  onViewMedicine: (id: bigint) => void;
  onSelectCategory: (category: string) => void;
}

const ARTICLES = [
  {
    id: "generic",
    icon: BookOpen,
    title: "Understanding Generic vs. Brand Medicines",
    desc: "Generic medicines contain the same active ingredients as brand-name drugs and work the same way in the body. Learn how to save money safely.",
    tag: "Education",
    image: "/assets/generated/article-generic-medicines.dim_400x240.jpg",
    color: "from-blue-600 to-blue-800",
  },
  {
    id: "interactions",
    icon: AlertTriangle,
    title: "Common Drug Interactions to Watch Out For",
    desc: "Some medicines can interact with others, affecting how well they work or causing dangerous side effects. Know before you combine.",
    tag: "Safety",
    image: "/assets/generated/article-drug-interactions.dim_400x240.jpg",
    color: "from-amber-500 to-orange-700",
  },
  {
    id: "labels",
    icon: Beaker,
    title: "How to Read Medicine Labels Correctly",
    desc: "From active ingredients to expiry dates, understanding medicine labels helps you take medications safely and effectively.",
    tag: "Guide",
    image: "/assets/generated/article-dosage-guide.dim_400x240.jpg",
    color: "from-emerald-600 to-teal-800",
  },
];

export default function HomePage({
  onSearch,
  onViewMedicine,
  onSelectCategory,
}: HomePageProps) {
  const [searchInput, setSearchInput] = useState("");
  const [topSearches, setTopSearches] = useState<Medicine[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [featuredMedicines, setFeaturedMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const { actor, isFetching } = useActor();

  useEffect(() => {
    if (!actor || isFetching) return;
    const load = async () => {
      try {
        setLoading(true);
        const [topMeds, cats, featuredIds] = await Promise.all([
          actor.getTopSearches(),
          actor.getAllCategories(),
          actor.getFeaturedMedicines(),
        ]);
        setTopSearches(topMeds.slice(0, 6));
        setCategories(cats);
        const medicines = await Promise.all(
          featuredIds.slice(0, 8).map((id) => actor.getMedicine(id)),
        );
        setFeaturedMedicines(medicines);
      } catch (err) {
        console.error("Failed to load home data:", err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [actor, isFetching]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) onSearch(searchInput.trim());
  };

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#163E6C] to-[#2D5A8F] py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="bg-white/15 text-white border border-white/25 mb-4 text-xs font-medium px-3 py-1">
              Comprehensive Medicine Database
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
              Know Your Medicine,
              <br />
              <span className="text-[#7DB8E8]">Stay Informed</span>
            </h1>
            <p className="text-white/70 text-base md:text-lg mb-8 max-w-2xl mx-auto">
              Search over thousands of medicines for uses, side effects, MRP,
              compositions, and alternatives.
            </p>
            <form
              onSubmit={handleSearch}
              className="flex gap-2 max-w-xl mx-auto"
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  data-ocid="hero.search_input"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search medicine name, brand, or category..."
                  className="pl-11 h-12 text-base bg-white border-0 shadow-lg rounded-xl"
                />
              </div>
              <Button
                data-ocid="hero.search.button"
                type="submit"
                className="h-12 px-6 bg-[#2F6FA8] hover:bg-[#2F6FA8]/90 text-white rounded-xl font-medium"
              >
                Search
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Top Searches */}
        {topSearches.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-[#2F6FA8]" />
              <h2 className="font-semibold text-foreground text-lg">
                Trending Searches
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {topSearches.map((med) => (
                <button
                  key={med.id.toString()}
                  type="button"
                  data-ocid="trending.pill.button"
                  onClick={() => onSearch(med.name)}
                  className="px-4 py-2 bg-white border border-border rounded-full text-sm text-foreground hover:border-[#2F6FA8] hover:text-[#2F6FA8] transition-colors shadow-xs"
                >
                  {med.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Categories */}
        {categories.length > 0 && (
          <section>
            <h2 className="font-semibold text-foreground text-lg mb-4">
              Browse by Category
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  data-ocid="category.filter.tab"
                  onClick={() => onSelectCategory(cat)}
                  className="px-4 py-2 bg-white border border-border rounded-lg text-sm text-foreground hover:bg-[#163E6C] hover:text-white hover:border-[#163E6C] transition-all shadow-xs font-medium"
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Featured Medicines */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-foreground text-xl">
              Featured Medicines
            </h2>
            <Button
              data-ocid="featured.view_all.button"
              variant="ghost"
              size="sm"
              onClick={() => onSearch("")}
              className="text-[#2F6FA8] hover:text-[#163E6C]"
            >
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => (
                <LoadingSkeleton key={n} />
              ))}
            </div>
          ) : featuredMedicines.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {featuredMedicines.map((med, i) => (
                <motion.div
                  key={med.id.toString()}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                >
                  <MedicineCard
                    medicine={med}
                    onView={() => onViewMedicine(med.id)}
                    index={i + 1}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div
              data-ocid="featured.empty_state"
              className="text-center py-16 text-muted-foreground"
            >
              <Beaker className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No featured medicines available yet.</p>
            </div>
          )}
        </section>

        {/* Health Articles */}
        <section className="pb-6">
          <h2 className="font-semibold text-foreground text-xl mb-6">
            Health Articles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ARTICLES.map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 + 0.2, duration: 0.3 }}
              >
                <Card className="overflow-hidden border border-border/60 shadow-card hover:shadow-card-hover transition-all group cursor-pointer rounded-xl">
                  <div
                    className={`h-40 bg-gradient-to-br ${article.color} relative flex items-center justify-center`}
                  >
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover absolute inset-0 opacity-30 mix-blend-luminosity"
                    />
                    <article.icon className="w-12 h-12 text-white/80 relative z-10" />
                  </div>
                  <CardContent className="p-5">
                    <Badge
                      variant="secondary"
                      className="text-xs mb-2 bg-[#F2F5F8] text-[#2F6FA8]"
                    >
                      {article.tag}
                    </Badge>
                    <h3 className="font-semibold text-foreground text-sm mb-2 leading-snug group-hover:text-[#2F6FA8] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      {article.desc}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
