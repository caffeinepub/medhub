import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldOff,
  Star,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Medicine } from "../backend.d";
import { useActor } from "../hooks/useActor";

const EMPTY_FORM = {
  name: "",
  brand: "",
  category: "",
  manufacturer: "",
  description: "",
  dosage: "",
  mrp: "",
  uses: "",
  sideEffects: "",
  chemicalComposition: "",
  substitutes: "",
  precautions: "",
  isFeatured: false,
};

type FormState = typeof EMPTY_FORM;

function toMedicine(form: FormState, id: bigint = BigInt(0)): Medicine {
  const splitList = (s: string) =>
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  return {
    id,
    name: form.name,
    brand: form.brand,
    category: form.category,
    manufacturer: form.manufacturer,
    description: form.description,
    dosage: form.dosage,
    mrp: Number.parseFloat(form.mrp) || 0,
    uses: splitList(form.uses),
    sideEffects: splitList(form.sideEffects),
    chemicalComposition: splitList(form.chemicalComposition),
    substitutes: splitList(form.substitutes),
    precautions: splitList(form.precautions),
    isFeatured: form.isFeatured,
    searchCount: BigInt(0),
  };
}

function toForm(med: Medicine): FormState {
  return {
    name: med.name,
    brand: med.brand,
    category: med.category,
    manufacturer: med.manufacturer,
    description: med.description,
    dosage: med.dosage,
    mrp: med.mrp.toString(),
    uses: med.uses.join(", "),
    sideEffects: med.sideEffects.join(", "),
    chemicalComposition: med.chemicalComposition.join(", "),
    substitutes: med.substitutes.join(", "),
    precautions: med.precautions.join(", "),
    isFeatured: med.isFeatured,
  };
}

export default function AdminPage() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [filtered, setFiltered] = useState<Medicine[]>([]);
  const [searchQ, setSearchQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { actor, isFetching } = useActor();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const [deleteTarget, setDeleteTarget] = useState<bigint | null>(null);

  useEffect(() => {
    if (!actor || isFetching) return;
    const init = async () => {
      try {
        setLoading(true);
        const admin = await actor.isCallerAdmin();
        setIsAdmin(admin);
        if (admin) {
          const meds = await actor.getAllMedicines();
          setMedicines(meds);
          setFiltered(meds);
        }
      } catch (err) {
        console.error(err);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, [actor, isFetching]);

  useEffect(() => {
    const q = searchQ.toLowerCase();
    setFiltered(
      q
        ? medicines.filter(
            (m) =>
              m.name.toLowerCase().includes(q) ||
              m.brand.toLowerCase().includes(q),
          )
        : medicines,
    );
  }, [searchQ, medicines]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setDialogOpen(true);
  };
  const openEdit = (med: Medicine) => {
    setForm(toForm(med));
    setEditingId(med.id);
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setSubmitting(true);
    try {
      if (editingId !== null) {
        await actor.updateMedicine(editingId, toMedicine(form, editingId));
        toast.success("Medicine updated");
      } else {
        const newId = await actor.addMedicine(toMedicine(form));
        toast.success(`Medicine added (ID: ${newId})`);
      }
      const meds = await actor.getAllMedicines();
      setMedicines(meds);
      setDialogOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (deleteTarget === null || !actor) return;
    try {
      await actor.deleteMedicine(deleteTarget);
      toast.success("Medicine deleted");
      const meds = await actor.getAllMedicines();
      setMedicines(meds);
    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleToggleFeatured = async (id: bigint) => {
    if (!actor) return;
    try {
      const newStatus = await actor.toggleFeaturedStatus(id);
      toast.success(newStatus ? "Marked as featured" : "Removed from featured");
      setMedicines((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isFeatured: newStatus } : m)),
      );
    } catch (err) {
      console.error(err);
      toast.error("Toggle failed");
    }
  };

  const setField = (key: keyof FormState, val: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  if (loading || isFetching) {
    return (
      <div
        data-ocid="admin.loading_state"
        className="flex items-center justify-center h-64"
      >
        <Loader2 className="w-8 h-8 animate-spin text-[#163E6C]" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        data-ocid="admin.error_state"
        className="max-w-lg mx-auto px-4 py-24 text-center"
      >
        <ShieldOff className="w-16 h-16 mx-auto mb-4 text-destructive/60" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          Access Denied
        </h2>
        <p className="text-muted-foreground text-sm">
          You need admin privileges to access this page. Please log in with an
          admin account.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            {medicines.length} medicines in database
          </p>
        </div>
        <Button
          data-ocid="admin.add.button"
          onClick={openAdd}
          className="bg-[#163E6C] hover:bg-[#2D5A8F] text-white"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Medicine
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-ocid="admin.search_input"
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value)}
          placeholder="Filter medicines..."
          className="pl-9 bg-white rounded-xl"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/60 overflow-hidden shadow-card bg-white">
        <Table data-ocid="admin.table">
          <TableHeader>
            <TableRow className="bg-[#F2F5F8]">
              <TableHead className="font-semibold">Name</TableHead>
              <TableHead className="font-semibold">Brand</TableHead>
              <TableHead className="font-semibold">Category</TableHead>
              <TableHead className="font-semibold">MRP</TableHead>
              <TableHead className="font-semibold">Featured</TableHead>
              <TableHead className="font-semibold text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((med, i) => (
              <TableRow
                key={med.id.toString()}
                data-ocid={`admin.item.${i + 1}`}
                className="hover:bg-[#F2F5F8]/50"
              >
                <TableCell className="font-medium text-sm">
                  {med.name}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {med.brand}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {med.category}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm font-medium text-[#163E6C]">
                  &#8377;{med.mrp.toFixed(2)}
                </TableCell>
                <TableCell>
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(med.id)}
                  >
                    <Star
                      className={`w-4 h-4 transition-colors ${
                        med.isFeatured
                          ? "text-amber-500 fill-amber-500"
                          : "text-muted-foreground/40"
                      }`}
                    />
                  </button>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      data-ocid={`admin.edit.button.${i + 1}`}
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(med)}
                      className="h-7 px-2"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      data-ocid={`admin.delete_button.${i + 1}`}
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTarget(med.id)}
                      className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-muted-foreground"
                >
                  No medicines found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          data-ocid="admin.dialog"
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>
              {editingId !== null ? "Edit Medicine" : "Add New Medicine"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  data-ocid="admin.name.input"
                  id="name"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  required
                  placeholder="e.g. Paracetamol 500mg"
                />
              </div>
              <div>
                <Label htmlFor="brand">Brand *</Label>
                <Input
                  data-ocid="admin.brand.input"
                  id="brand"
                  value={form.brand}
                  onChange={(e) => setField("brand", e.target.value)}
                  required
                  placeholder="e.g. Calpol"
                />
              </div>
              <div>
                <Label htmlFor="category">Category *</Label>
                <Input
                  data-ocid="admin.category.input"
                  id="category"
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                  required
                  placeholder="e.g. Analgesics"
                />
              </div>
              <div>
                <Label htmlFor="mrp">MRP (&#8377;) *</Label>
                <Input
                  data-ocid="admin.mrp.input"
                  id="mrp"
                  type="number"
                  step="0.01"
                  value={form.mrp}
                  onChange={(e) => setField("mrp", e.target.value)}
                  required
                  placeholder="e.g. 45.50"
                />
              </div>
              <div>
                <Label htmlFor="manufacturer">Manufacturer</Label>
                <Input
                  data-ocid="admin.manufacturer.input"
                  id="manufacturer"
                  value={form.manufacturer}
                  onChange={(e) => setField("manufacturer", e.target.value)}
                  placeholder="e.g. GlaxoSmithKline"
                />
              </div>
              <div>
                <Label htmlFor="dosage">Dosage</Label>
                <Input
                  data-ocid="admin.dosage.input"
                  id="dosage"
                  value={form.dosage}
                  onChange={(e) => setField("dosage", e.target.value)}
                  placeholder="e.g. 500mg every 4-6 hours"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                data-ocid="admin.description.textarea"
                id="description"
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                rows={3}
                placeholder="Brief description of the medicine..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="uses">Uses (comma-separated)</Label>
                <Textarea
                  data-ocid="admin.uses.textarea"
                  id="uses"
                  value={form.uses}
                  onChange={(e) => setField("uses", e.target.value)}
                  rows={2}
                  placeholder="Pain relief, Fever reduction"
                />
              </div>
              <div>
                <Label htmlFor="sideEffects">
                  Side Effects (comma-separated)
                </Label>
                <Textarea
                  data-ocid="admin.side_effects.textarea"
                  id="sideEffects"
                  value={form.sideEffects}
                  onChange={(e) => setField("sideEffects", e.target.value)}
                  rows={2}
                  placeholder="Nausea, Drowsiness"
                />
              </div>
              <div>
                <Label htmlFor="chemicalComposition">
                  Chemical Composition (comma-separated)
                </Label>
                <Textarea
                  data-ocid="admin.composition.textarea"
                  id="chemicalComposition"
                  value={form.chemicalComposition}
                  onChange={(e) =>
                    setField("chemicalComposition", e.target.value)
                  }
                  rows={2}
                  placeholder="Paracetamol 500mg"
                />
              </div>
              <div>
                <Label htmlFor="substitutes">
                  Substitutes (comma-separated)
                </Label>
                <Textarea
                  data-ocid="admin.substitutes.textarea"
                  id="substitutes"
                  value={form.substitutes}
                  onChange={(e) => setField("substitutes", e.target.value)}
                  rows={2}
                  placeholder="Dolo 650, Tylenol"
                />
              </div>
              <div className="col-span-1 sm:col-span-2">
                <Label htmlFor="precautions">
                  Precautions (comma-separated)
                </Label>
                <Textarea
                  data-ocid="admin.precautions.textarea"
                  id="precautions"
                  value={form.precautions}
                  onChange={(e) => setField("precautions", e.target.value)}
                  rows={2}
                  placeholder="Avoid alcohol, Not for children under 2"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                data-ocid="admin.featured.checkbox"
                id="isFeatured"
                checked={form.isFeatured}
                onCheckedChange={(checked) => setField("isFeatured", !!checked)}
              />
              <Label htmlFor="isFeatured" className="cursor-pointer">
                Mark as Featured
              </Label>
            </div>

            <DialogFooter>
              <Button
                data-ocid="admin.cancel.button"
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                data-ocid="admin.submit.button"
                type="submit"
                disabled={submitting}
                className="bg-[#163E6C] hover:bg-[#2D5A8F] text-white"
              >
                {submitting && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {editingId !== null ? "Update" : "Add Medicine"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent data-ocid="admin.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Medicine</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this medicine? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="admin.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
