import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import AdminPage from "./pages/AdminPage";
import CategoryPage from "./pages/CategoryPage";
import ComparePage from "./pages/ComparePage";
import HomePage from "./pages/HomePage";
import MedicineDetailPage from "./pages/MedicineDetailPage";
import SearchPage from "./pages/SearchPage";

type Page = "home" | "search" | "detail" | "compare" | "category" | "admin";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMedicineId, setSelectedMedicineId] = useState<bigint | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [compareList, setCompareList] = useState<bigint[]>([]);

  const navigateToSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage("search");
  };

  const navigateToDetail = (id: bigint) => {
    setSelectedMedicineId(id);
    setCurrentPage("detail");
  };

  const navigateToCategory = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage("category");
  };

  const addToCompare = (id: bigint) => {
    setCompareList((prev) => {
      if (prev.some((x) => x === id)) return prev;
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const removeFromCompare = (id: bigint) => {
    setCompareList((prev) => prev.filter((x) => x !== id));
  };

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return (
          <HomePage
            onSearch={navigateToSearch}
            onViewMedicine={navigateToDetail}
            onSelectCategory={navigateToCategory}
          />
        );
      case "search":
        return (
          <SearchPage
            initialQuery={searchQuery}
            onViewMedicine={navigateToDetail}
            onSearch={navigateToSearch}
          />
        );
      case "detail":
        return selectedMedicineId !== null ? (
          <MedicineDetailPage
            medicineId={selectedMedicineId}
            onBack={() => setCurrentPage("home")}
            onSearch={navigateToSearch}
            compareList={compareList}
            onAddToCompare={addToCompare}
            onRemoveFromCompare={removeFromCompare}
            onViewCompare={() => setCurrentPage("compare")}
          />
        ) : null;
      case "compare":
        return (
          <ComparePage
            medicineIds={compareList}
            onSearch={navigateToSearch}
            onViewMedicine={navigateToDetail}
            onRemoveFromCompare={removeFromCompare}
          />
        );
      case "category":
        return (
          <CategoryPage
            initialCategory={selectedCategory}
            onSelectCategory={navigateToCategory}
            onViewMedicine={navigateToDetail}
          />
        );
      case "admin":
        return <AdminPage />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar
        onSearch={navigateToSearch}
        onHome={() => setCurrentPage("home")}
        onAdmin={() => setCurrentPage("admin")}
        onCompare={() => setCurrentPage("compare")}
        compareCount={compareList.length}
      />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <Toaster richColors />
    </div>
  );
}
