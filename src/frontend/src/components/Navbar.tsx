import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BarChart2, Menu, Pill, Search, Settings, X } from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface NavbarProps {
  onSearch: (query: string) => void;
  onHome: () => void;
  onAdmin: () => void;
  onCompare: () => void;
  compareCount: number;
}

export default function Navbar({
  onSearch,
  onHome,
  onAdmin,
  onCompare,
  compareCount,
}: NavbarProps) {
  const [searchVal, setSearchVal] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { login, clear, identity, isLoggingIn, isInitializing } =
    useInternetIdentity();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      onSearch(searchVal.trim());
      setMobileOpen(false);
    }
  };

  const principalShort = identity
    ? `${identity.getPrincipal().toString().slice(0, 8)}...`
    : null;

  return (
    <header className="sticky top-0 z-50 bg-[#163E6C] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <button
            type="button"
            data-ocid="nav.home.link"
            onClick={onHome}
            className="flex items-center gap-2 text-white shrink-0 hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">MedHub</span>
          </button>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md"
          >
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              <Input
                data-ocid="nav.search_input"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search medicines..."
                className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:bg-white/20 focus:border-white/50 h-9"
              />
            </div>
          </form>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-2">
            <Button
              data-ocid="nav.compare.button"
              variant="ghost"
              size="sm"
              onClick={onCompare}
              className="text-white/80 hover:text-white hover:bg-white/10 relative"
            >
              <BarChart2 className="w-4 h-4 mr-1" />
              Compare
              {compareCount > 0 && (
                <Badge className="ml-1 bg-[#2F6FA8] text-white text-xs px-1.5 py-0">
                  {compareCount}
                </Badge>
              )}
            </Button>

            {identity && (
              <Button
                data-ocid="nav.admin.button"
                variant="ghost"
                size="sm"
                onClick={onAdmin}
                className="text-white/80 hover:text-white hover:bg-white/10"
              >
                <Settings className="w-4 h-4 mr-1" />
                Admin
              </Button>
            )}

            {identity ? (
              <div className="flex items-center gap-2">
                <span className="text-white/70 text-xs">{principalShort}</span>
                <Button
                  data-ocid="nav.logout.button"
                  size="sm"
                  variant="outline"
                  onClick={clear}
                  className="text-white border-white/30 hover:bg-white/10 hover:text-white bg-transparent"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Button
                data-ocid="nav.login.button"
                size="sm"
                onClick={login}
                disabled={isLoggingIn || isInitializing}
                className="bg-[#2F6FA8] hover:bg-[#2F6FA8]/90 text-white border-0"
              >
                {isLoggingIn ? "Logging in..." : "Login"}
              </Button>
            )}
          </nav>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="md:hidden text-white"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#163E6C] border-t border-white/10 px-4 pb-4">
          <form onSubmit={handleSearch} className="mt-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              <Input
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search medicines..."
                className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/50"
              />
            </div>
          </form>
          <div className="flex flex-col gap-2 mt-3">
            <Button
              variant="ghost"
              onClick={() => {
                onCompare();
                setMobileOpen(false);
              }}
              className="text-white justify-start"
            >
              <BarChart2 className="w-4 h-4 mr-2" /> Compare ({compareCount})
            </Button>
            {identity && (
              <Button
                variant="ghost"
                onClick={() => {
                  onAdmin();
                  setMobileOpen(false);
                }}
                className="text-white justify-start"
              >
                <Settings className="w-4 h-4 mr-2" /> Admin
              </Button>
            )}
            {identity ? (
              <Button
                variant="outline"
                onClick={clear}
                className="text-white border-white/30 bg-transparent"
              >
                Logout
              </Button>
            ) : (
              <Button
                onClick={login}
                disabled={isLoggingIn}
                className="bg-[#2F6FA8] text-white"
              >
                Login
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
