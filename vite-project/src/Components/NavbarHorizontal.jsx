import { useState } from "react";
import { Search, Menu, X, LogIn, HelpCircle } from "lucide-react";
import logoUtn from "../assets/logo.png";

export default function NavbarHorizontal({
  activePage = "inicio",
  onNavigate,
  onLoginClick,
  onSearch,
  onHelpClick,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const links = [
    { id: "inicio", label: "Inicio" },
    { id: "expedientes", label: "Expedientes" },
    { id: "actas", label: "Actas" },
    { id: "reuniones", label: "Reuniones" },
  ];

  const handleNav = (id) => {
    setMobileOpen(false);
    onNavigate?.(id);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setBusqueda(val);
    onSearch?.(val);
  };

  return (
    <nav className="bg-[#0a2558] border-b border-blue-800/60 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Institucional UTN FRT */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none shrink-0"
            onClick={() => handleNav("inicio")}
          >
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm p-1">
              <img
                src={logoUtn}
                alt="Logo UTN FRT"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-white text-sm font-bold leading-tight tracking-tight whitespace-nowrap">
                Consejo Departamental de Sistemas
              </p>
              <p className="text-sky-200 text-[11px] font-medium whitespace-nowrap">
                UTN · Facultad Regional Tucumán
              </p>
            </div>
          </div>

          {/* Links Desktop */}
          <div className="hidden lg:flex items-center gap-1 min-w-0">
            {links.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`px-3 xl:px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  activePage === link.id
                    ? "bg-[#1d63dc] text-white shadow-sm"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Acciones Desktop */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-2 bg-white/10 border border-blue-400/30 rounded-lg px-3 py-1.5 w-36 xl:w-48 focus-within:bg-white/15 focus-within:border-sky-300 transition-colors">
              <Search className="w-4 h-4 text-sky-200 shrink-0" />
              <input
                type="text"
                value={busqueda}
                onChange={handleSearchChange}
                placeholder="Buscar expediente..."
                className="bg-transparent text-white placeholder-blue-200/75 text-xs outline-none w-full"
              />
            </div>

            {onHelpClick && (
              <button
                type="button"
                onClick={onHelpClick}
                title="Ayuda del portal"
                className="p-2 rounded-lg text-sky-200 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={onLoginClick}
              className="flex items-center gap-2 bg-[#1d63dc] hover:bg-[#2563eb] text-white text-sm font-semibold px-3.5 xl:px-4 py-2 rounded-lg shadow-sm whitespace-nowrap transition-colors shrink-0"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              Iniciar sesión
            </button>
          </div>

          {/* Menu Movil */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 shrink-0"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden pb-4 pt-2 border-t border-blue-800 space-y-2">
            {links.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${
                  activePage === link.id
                    ? "bg-[#1d63dc] text-white"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false);
                onLoginClick?.();
              }}
              className="w-full flex items-center justify-center gap-2 bg-[#1d63dc] text-white text-sm font-semibold px-4 py-2.5 rounded-lg"
            >
              <LogIn className="w-4 h-4" />
              Iniciar sesión
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
