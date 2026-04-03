import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Medicine } from "../backend.d";
import LoadingSkeleton from "../components/LoadingSkeleton";
import MedicineCard from "../components/MedicineCard";
import { useActor } from "../hooks/useActor";

interface SearchPageProps {
  initialQuery: string;
  onViewMedicine: (id: bigint) => void;
  onSearch: (query: string) => void;
}

export default function SearchPage({
  initialQuery,
  onViewMedicine,
  onSearch,
}: SearchPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Medicine[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { actor, isFetching } = useActor();

  useEffect(() => {
    if (!actor || isFetching) return;
    actor.getAllCategories().then(setCategories).catch(console.error);
  }, [actor, isFetching]);

  const doSearch = useCallback(
    async (q: string, cat: string | null) => {
      if (!actor) return;
      setLoading(true);
      try {
        let meds: Medicine[];
        if (cat) {
          meds = await actor.getMedicinesByCategory(cat);
          if (q.trim()) {
            const lower = q.toLowerCase();
            meds = meds.filter(
              (m) =>
                m.name.toLowerCase().includes(lower) ||
                m.brand.toLowerCase().includes(lower),
            );
          }
        } else if (q.trim()) {
          meds = await actor.searchMedicines(q.trim());
        } else {
          meds = await actor.getAllMedicines();
        }
        setResults(meds);
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setLoading(false);
      }
    },
    [actor],
  );

  useEffect(() => {
    if (!actor || isFetching) return;
    const timer = setTimeout(() => {
      void doSearch(query, selectedCategory);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, selectedCategory, doSearch, actor, isFetching]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            data-ocid="search.search_input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              onSearch(e.target.value);
            }}
            placeholder="Search medicines by name, brand, or category..."
            className="pl-11 h-11 w-full bg-white border border-border rounded-xl shadow-xs px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                onSearch("");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {categories.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap mb-6">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <button
            type="button"
            data-ocid="search.all.tab"
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedCategory === null
                ? "bg-[#163E6C] text-white"
                : "bg-white border border-border text-foreground hover:border-[#163E6C]/40"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              data-ocid="search.category.tab"
              onClick={() =>
                setSelectedCategory(cat === selectedCategory ? null : cat)
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-[#163E6C] text-white"
                  : "bg-white border border-border text-foreground hover:border-[#163E6C]/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-muted-foreground">
          {loading ? (
            "Searching..."
          ) : (
            <>
              <span className="font-semibold text-foreground">
                {results.length}
              </span>{" "}
              medicines found
              {query && (
                <>
                  {" "}
                  for &ldquo;
                  <span className="font-medium text-foreground">{query}</span>
                  &rdquo;
                </>
              )}
              {selectedCategory && (
                <>
                  {" "}
                  in{" "}
                  <Badge variant="secondary" className="ml-1">
                    {selectedCategory}
                  </Badge>
                </>
              )}
            </>
          )}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => (
            <LoadingSkeleton key={n} />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div
          data-ocid="search.list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          {results.map((med, i) => (
            <MedicineCard
              key={med.id.toString()}
              medicine={med}
              onView={() => onViewMedicine(med.id)}
              index={i + 1}
            />
          ))}
        </div>
      ) : (
        <div data-ocid="search.empty_state" className="text-center py-24">
          <PackageSearch className="w-14 h-14 mx-auto mb-4 text-muted-foreground/40" />
          <h3 className="text-lg font-semibold text-foreground mb-1">
            No medicines found
          </h3>
          <p className="text-muted-foreground text-sm">
            Try a different search term or browse by category above.
          </p>
        </div>
      )}
    </div>
  );
}
