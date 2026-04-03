import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GitCompare, Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Medicine } from "../backend.d";
import { useActor } from "../hooks/useActor";

interface ComparePageProps {
  medicineIds: bigint[];
  onSearch: (query: string) => void;
  onViewMedicine: (id: bigint) => void;
  onRemoveFromCompare: (id: bigint) => void;
}

const ROWS: { label: string; key: keyof Medicine }[] = [
  { label: "Name", key: "name" },
  { label: "Brand", key: "brand" },
  { label: "Category", key: "category" },
  { label: "Manufacturer", key: "manufacturer" },
  { label: "Dosage", key: "dosage" },
  { label: "Uses", key: "uses" },
  { label: "Side Effects", key: "sideEffects" },
  { label: "Composition", key: "chemicalComposition" },
  { label: "Precautions", key: "precautions" },
  { label: "Substitutes", key: "substitutes" },
];

function renderCellValue(val: unknown): React.ReactNode {
  if (Array.isArray(val)) {
    if (val.length === 0)
      return <span className="text-muted-foreground text-xs">&mdash;</span>;
    return (
      <ul className="space-y-1">
        {(val as string[]).map((item) => (
          <li key={item} className="text-xs flex items-start gap-1.5">
            <span className="w-1 h-1 bg-[#2F6FA8] rounded-full mt-1.5 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    );
  }
  if (typeof val === "bigint") return val.toString();
  if (typeof val === "boolean") return val ? "Yes" : "No";
  return <span className="text-sm">{String(val)}</span>;
}

export default function ComparePage({
  medicineIds,
  onSearch,
  onViewMedicine,
  onRemoveFromCompare,
}: ComparePageProps) {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [addQuery, setAddQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(false);
  const { actor, isFetching } = useActor();

  useEffect(() => {
    if (!actor || isFetching || medicineIds.length === 0) {
      setMedicines([]);
      return;
    }
    setLoading(true);
    Promise.all(medicineIds.map((id) => actor.getMedicine(id)))
      .then(setMedicines)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [medicineIds, actor, isFetching]);

  useEffect(() => {
    if (!actor || !addQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const results = await actor.searchMedicines(addQuery);
        setSearchResults(
          results
            .filter((m) => !medicineIds.some((id) => id === m.id))
            .slice(0, 5),
        );
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [addQuery, medicineIds, actor]);

  if (medicineIds.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <GitCompare className="w-14 h-14 mx-auto mb-4 text-muted-foreground/40" />
        <h2 className="text-xl font-semibold text-foreground mb-2">
          No medicines to compare
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          Search for medicines and use the &ldquo;Compare&rdquo; button to add
          them here.
        </p>
        <Button
          data-ocid="compare.search.button"
          onClick={() => onSearch("")}
          className="bg-[#163E6C] text-white"
        >
          Browse Medicines
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Medicine Comparison
          </h1>
          <p className="text-muted-foreground text-sm">
            {medicines.length} medicines selected (max 3)
          </p>
        </div>
        {medicines.length < 3 && (
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-ocid="compare.search_input"
              value={addQuery}
              onChange={(e) => setAddQuery(e.target.value)}
              placeholder="Add medicine..."
              className="pl-9 h-9 text-sm bg-white rounded-xl"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-10 left-0 right-0 bg-white border border-border rounded-xl shadow-card z-10">
                {searchResults.map((med) => (
                  <button
                    key={med.id.toString()}
                    type="button"
                    data-ocid="compare.add.button"
                    onClick={() => {
                      onViewMedicine(med.id);
                      setAddQuery("");
                      setSearchResults([]);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#F2F5F8] transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#2F6FA8]" />
                    <span className="font-medium">{med.name}</span>
                    <span className="text-muted-foreground text-xs">
                      {med.brand}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compare chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        {medicines.map((med) => (
          <div
            key={med.id.toString()}
            className="flex items-center gap-2 bg-[#163E6C] text-white rounded-full px-3 py-1.5 text-sm"
          >
            <span className="font-medium">{med.name}</span>
            <button
              type="button"
              data-ocid="compare.remove.button"
              onClick={() => onRemoveFromCompare(med.id)}
              className="text-white/70 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {loading ? (
        <div
          data-ocid="compare.loading_state"
          className="text-center py-12 text-muted-foreground"
        >
          Loading comparison...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60 shadow-card bg-white">
          <Table data-ocid="compare.table">
            <TableHeader>
              <TableRow className="bg-[#163E6C] hover:bg-[#163E6C]">
                <TableHead className="text-white/80 font-semibold w-36">
                  Property
                </TableHead>
                {medicines.map((med) => (
                  <TableHead
                    key={med.id.toString()}
                    className="text-white font-semibold"
                  >
                    <div>{med.name}</div>
                    <Badge className="bg-white/20 text-white/80 text-xs border-0 mt-1">
                      {med.category}
                    </Badge>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="hover:bg-[#F2F5F8]/50">
                <TableCell className="font-semibold text-foreground text-sm">
                  MRP
                </TableCell>
                {medicines.map((med) => (
                  <TableCell
                    key={med.id.toString()}
                    className="text-sm font-medium text-[#163E6C]"
                  >
                    &#8377;{med.mrp.toFixed(2)}
                  </TableCell>
                ))}
              </TableRow>
              {ROWS.map((row) => (
                <TableRow key={row.key} className="hover:bg-[#F2F5F8]/50">
                  <TableCell className="font-semibold text-foreground text-sm">
                    {row.label}
                  </TableCell>
                  {medicines.map((med) => (
                    <TableCell
                      key={med.id.toString()}
                      className="text-muted-foreground align-top py-3"
                    >
                      {renderCellValue(med[row.key])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
