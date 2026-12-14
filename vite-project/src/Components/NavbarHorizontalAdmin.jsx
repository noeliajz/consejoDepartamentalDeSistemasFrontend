import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderOpen,
  GitBranch,
  CalendarDays,
  ListChecks,
  Users,
  CheckSquare,
  FileText,
  Gavel,
  Bell,
  UserCog,
  BarChart3,
  HardDrive,
  ShieldCheck,
  HelpCircle,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Scale,
} from "lucide-react";
import logoUtn from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import HelpModal from "./HelpModal";
import PrivacidadModal from "./PrivacidadModal";

const ROLE_LABELS = {
  administrador: { label: "Administrador", badge: "bg-sky-400/20 text-sky-200 border-sky-400/40" },
  director: { label: "Director", badge: "bg-amber-400/20 text-amber-200 border-amber-400/40" },
  secretaria: { label: "Secretaría", badge: "bg-emerald-400/20 text-emerald-200 border-emerald-400/40" },
  consejero: { label: "Consejero", badge: "bg-indigo-400/20 text-indigo-200 border-indigo-400/40" },
};

function buildMenuForRole(rol) {
  switch (rol) {
    case "administrador":
      return [
        { id: "panel", label: "Panel", to: "/Dashboard", icon: LayoutDashboard },
        {
          id: "expedientes",
          label: "Expedientes",
          icon: FolderOpen,
          items: [
            { label: "Gestión de Expedientes", to: "/Expediente", icon: FolderOpen },
            { label: "Comisiones y Dictámenes", to: "/Comision", icon: Scale },
            { label: "Trazabilidad", to: "/Trazabilidad", icon: GitBranch },
          ],
        },
        {
          id: "sesiones",
          label: "Sesiones",
          icon: CalendarDays,
          items: [
            { label: "Reuniones", to: "/Reunion", icon: CalendarDays },
            { label: "Temario y Orden del Día", to: "/TemarioProvisorio", icon: ListChecks },
            { label: "Votación", to: "/Votacion", icon: CheckSquare },
            { label: "Actas de Reunión", to: "/Acta", icon: FileText },
            { label: "Disposiciones", to: "/Disposicion", icon: Gavel },
          ],
        },
        {
          id: "consejo",
          label: "Consejo",
          icon: Users,
          items: [
            { label: "Consejeros y Licencias", to: "/Consejero", icon: Users },
            { label: "Constitución y Proclamación", to: "/Constitucion", icon: ShieldCheck },
            { label: "Notificaciones WhatsApp / Email", to: "/Notificacion", icon: Bell },
          ],
        },
        {
          id: "reportes",
          label: "Reportes",
          icon: BarChart3,
          items: [
            { label: "Reportes y Estadísticas", to: "/Reporte", icon: BarChart3 },
            { label: "Google Drive Institucional", to: "/PythonDrive", icon: HardDrive },
          ],
        },
        {
          id: "sistema",
          label: "Sistema",
          icon: UserCog,
          items: [
            { label: "Usuarios y Roles", to: "/Usuario", icon: UserCog },
            { label: "Auditoría y Parámetros", to: "/Auditoria", icon: ShieldCheck },
          ],
        },
      ];

    case "director":
      return [
        { id: "panel", label: "Panel", to: "/Dashboard", icon: LayoutDashboard },
        {
          id: "expedientes",
          label: "Expedientes",
          icon: FolderOpen,
          items: [
            { label: "Gestión de Expedientes", to: "/Expediente", icon: FolderOpen },
            { label: "Comisiones y Dictámenes", to: "/Comision", icon: Scale },
            { label: "Trazabilidad", to: "/Trazabilidad", icon: GitBranch },
          ],
        },
        {
          id: "sesiones",
          label: "Sesiones",
          icon: CalendarDays,
          items: [
            { label: "Reuniones", to: "/Reunion", icon: CalendarDays },
            { label: "Temario y Orden del Día", to: "/TemarioProvisorio", icon: ListChecks },
            { label: "Votación", to: "/Votacion", icon: CheckSquare },
            { label: "Actas (Aprobación)", to: "/Acta", icon: FileText },
            { label: "Disposiciones", to: "/Disposicion", icon: Gavel },
          ],
        },
        {
          id: "consejo",
          label: "Consejo",
          icon: Users,
          items: [
            { label: "Padrón de Consejeros (Lectura)", to: "/Consejero", icon: Users },
            { label: "Constitución y Proclamación", to: "/Constitucion", icon: ShieldCheck },
            { label: "Notificaciones WhatsApp / Email", to: "/Notificacion", icon: Bell },
          ],
        },
        {
          id: "reportes",
          label: "Reportes",
          icon: BarChart3,
          items: [
            { label: "Reportes y Estadísticas", to: "/Reporte", icon: BarChart3 },
            { label: "Google Drive Institucional", to: "/PythonDrive", icon: HardDrive },
          ],
        },
        { id: "auditoria", label: "Auditoría", to: "/Auditoria", icon: ShieldCheck },
      ];

    case "secretaria":
      return [
        { id: "panel", label: "Panel", to: "/Dashboard", icon: LayoutDashboard },
        {
          id: "expedientes",
          label: "Expedientes",
          icon: FolderOpen,
          items: [
            { label: "Gestión de Expedientes", to: "/Expediente", icon: FolderOpen },
            { label: "Comisiones y Dictámenes", to: "/Comision", icon: Scale },
            { label: "Trazabilidad", to: "/Trazabilidad", icon: GitBranch },
          ],
        },
        {
          id: "sesiones",
          label: "Sesiones",
          icon: CalendarDays,
          items: [
            { label: "Reuniones y Convocatorias", to: "/Reunion", icon: CalendarDays },
            { label: "Temario y Orden del Día", to: "/TemarioProvisorio", icon: ListChecks },
            { label: "Votación", to: "/Votacion", icon: CheckSquare },
            { label: "Actas de Reunión", to: "/Acta", icon: FileText },
            { label: "Disposiciones", to: "/Disposicion", icon: Gavel },
          ],
        },
        {
          id: "consejo",
          label: "Consejo",
          icon: Users,
          items: [
            { label: "Padrón de Consejeros (Lectura)", to: "/Consejero", icon: Users },
            { label: "Constitución y Proclamación", to: "/Constitucion", icon: ShieldCheck },
            { label: "Notificaciones WhatsApp / Email", to: "/Notificacion", icon: Bell },
          ],
        },
        {
          id: "reportes",
          label: "Reportes",
          icon: BarChart3,
          items: [
            { label: "Reportes y Estadísticas", to: "/Reporte", icon: BarChart3 },
            { label: "Google Drive Institucional", to: "/PythonDrive", icon: HardDrive },
          ],
        },
        { id: "auditoria", label: "Auditoría", to: "/Auditoria", icon: ShieldCheck },
      ];

    case "consejero":
    default:
      return [
        { id: "panel", label: "Panel", to: "/Dashboard", icon: LayoutDashboard },
        {
          id: "expedientes",
          label: "Expedientes",
          icon: FolderOpen,
          items: [
            { label: "Consultar Expedientes", to: "/Expediente", icon: FolderOpen },
            { label: "Comisiones y Dictámenes", to: "/Comision", icon: Scale },
            { label: "Trazabilidad", to: "/Trazabilidad", icon: GitBranch },
          ],
        },
        {
          id: "sesiones",
          label: "Sesiones",
          icon: CalendarDays,
          items: [
            { label: "Reuniones", to: "/Reunion", icon: CalendarDays },
            { label: "Orden del Día", to: "/TemarioProvisorio", icon: ListChecks },
            { label: "Actas de Reunión", to: "/Acta", icon: FileText },
            { label: "Disposiciones", to: "/Disposicion", icon: Gavel },
          ],
        },
        { id: "votar", label: "Votar", to: "/Votacion", icon: CheckSquare },
        {
          id: "documentos",
          label: "Documentos",
          icon: BarChart3,
          items: [
            { label: "Reportes y Estadísticas", to: "/Reporte", icon: BarChart3 },
            { label: "Google Drive Institucional", to: "/PythonDrive", icon: HardDrive },
            { label: "Constitución del Consejo", to: "/Constitucion", icon: ShieldCheck },
          ],
        },
      ];
  }
}

export default function NavbarHorizontalAdmin() {
  const { usuario, rol, cerrarSesion } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [privOpen, setPrivOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("ayuda") === "1") {
      setHelpOpen(true);
    }
  }, [location.search]);

  useEffect(() => {
    const handler = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [location.pathname]);

  const menuGroups = buildMenuForRole(rol);

  const handleLogout = () => {
    cerrarSesion();
    navigate("/Login");
  };

  const nombreDisplay = usuario
    ? `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim() || usuario.mail
    : "Invitado";

  const roleMeta = ROLE_LABELS[rol] || {
    label: rol ? rol.charAt(0).toUpperCase() + rol.slice(1) : "Usuario",
    badge: "bg-white/10 text-sky-200 border-white/20",
  };

  return (
    <>
      <header
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-50 bg-[#0a2558] text-white border-b border-blue-800/80 shadow-md"
      >
        <div className="w-full max-w-[1440px] mx-auto px-3 xl:px-4 2xl:px-6 h-16 flex items-center justify-between gap-2">
          {/* Marca institucional */}
          <Link
            to="/Dashboard"
            className="flex items-center gap-2 2xl:gap-2.5 text-white no-underline shrink-0"
          >
            <div className="w-8 h-8 2xl:w-9 2xl:h-9 bg-white rounded-lg p-1 flex items-center justify-center shadow-sm shrink-0">
              <img src={logoUtn} alt="UTN FRT" className="w-full h-full object-contain" />
            </div>
            <div className="leading-tight">
              <p className="text-xs xl:text-[13px] 2xl:text-sm font-bold text-white m-0 whitespace-nowrap">
                <span className="xl:hidden">Consejo de Sistemas</span>
                <span className="hidden xl:inline">Consejo Departamental de Sistemas</span>
              </p>
              <p className="text-[10px] 2xl:text-[11px] text-sky-200 m-0 whitespace-nowrap">
                UTN · Facultad Regional Tucumán
              </p>
            </div>
          </Link>

          {/* Menú Único Adaptativo por Rol (Desktop >= lg) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            {menuGroups.map((grp, idx) => {
              const Icon = grp.icon;
              const alignRight = idx >= menuGroups.length - 2;
              if (grp.to) {
                const active = location.pathname === grp.to;
                return (
                  <Link
                    key={grp.id}
                    to={grp.to}
                    className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-2.5 2xl:px-3 py-1.5 2xl:py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors no-underline ${
                      active
                        ? "bg-[#1d63dc] text-white"
                        : "text-blue-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 shrink-0" />
                    {grp.label}
                  </Link>
                );
              }
              const isOpen = openDropdown === grp.id;
              const isGroupActive = grp.items?.some((it) => location.pathname.startsWith(it.to));
              return (
                <div key={grp.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : grp.id)}
                    className={`flex items-center gap-1 xl:gap-1.5 px-2 xl:px-2.5 2xl:px-3 py-1.5 2xl:py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      isGroupActive || isOpen
                        ? "bg-[#1d63dc] text-white"
                        : "text-blue-100 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 shrink-0" />
                    {grp.label}
                    <ChevronDown
                      className={`w-3 h-3 2xl:w-3.5 2xl:h-3.5 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      className={`absolute ${
                        alignRight ? "right-0" : "left-0"
                      } mt-1.5 w-64 bg-white text-slate-800 rounded-xl shadow-xl border border-blue-100 py-1.5 z-50`}
                    >
                      {grp.items.map((it) => {
                        const SubIcon = it.icon;
                        const subActive = location.pathname === it.to;
                        return (
                          <Link
                            key={it.to}
                            to={it.to}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium transition-colors no-underline ${
                              subActive
                                ? "bg-blue-50 text-[#154696] font-semibold"
                                : "text-slate-700 hover:bg-blue-50/70 hover:text-[#0a2558]"
                            }`}
                          >
                            <SubIcon className="w-4 h-4 text-[#154696] shrink-0" />
                            {it.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Derecha: Ayuda + Usuario + Rol + Salir */}
          <div className="hidden lg:flex items-center gap-1.5 2xl:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPrivOpen(true)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-200 text-xs font-medium whitespace-nowrap transition-colors"
              title="Privacidad y Datos Personales (Ley 27.457)"
              aria-label="Privacidad"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="flex items-center gap-1.5 px-2 2xl:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sky-100 text-xs font-medium whitespace-nowrap transition-colors"
              title="Ayuda contextual (RNF-USAB-02)"
              aria-label="Ayuda"
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span className="hidden 2xl:inline">Ayuda</span>
            </button>

            <div className="flex items-center gap-2 bg-blue-900/60 border border-blue-700/60 rounded-lg px-2 2xl:px-3 py-1">
              <div className="w-6 h-6 rounded-full bg-[#1d63dc] flex items-center justify-center text-[11px] font-bold shrink-0">
                {nombreDisplay.charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight text-left">
                <p
                  className="text-[11px] font-semibold text-white m-0 max-w-[95px] xl:max-w-[115px] 2xl:max-w-[140px] truncate"
                  title={nombreDisplay}
                >
                  {nombreDisplay}
                </p>
                <span
                  className={`inline-block mt-0.5 px-1.5 py-0 rounded border text-[9px] font-bold uppercase tracking-wide ${roleMeta.badge}`}
                >
                  {roleMeta.label}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1 px-2 2xl:px-2.5 py-2 rounded-lg bg-blue-800/80 hover:bg-blue-700 text-white text-xs font-medium transition-colors shrink-0"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Botones Mobile (< lg) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPrivOpen(true)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-200 text-xs font-medium whitespace-nowrap transition-colors"
              title="Privacidad y Datos Personales (Ley 27.457)"
              aria-label="Privacidad"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="p-2 rounded-lg hover:bg-white/10 text-sky-200"
              aria-label="Ayuda"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg hover:bg-white/10 text-white"
              aria-label="Menú"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Drawer Mobile */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#071b42] border-t border-blue-800 px-4 py-3 max-h-[80vh] overflow-y-auto space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-blue-800/60">
              <div>
                <p className="text-xs font-semibold text-white m-0">{nombreDisplay}</p>
                <span
                  className={`inline-block mt-1 px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${roleMeta.badge}`}
                >
                  Rol: {roleMeta.label}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-800 text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" /> Salir
              </button>
            </div>
            {menuGroups.map((grp) => (
              <div key={grp.id} className="space-y-1">
                {grp.to ? (
                  <Link
                    to={grp.to}
                    className="block px-3 py-2 rounded-lg bg-white/10 text-sm font-semibold text-white no-underline"
                  >
                    {grp.label}
                  </Link>
                ) : (
                  <>
                    <p className="text-[11px] uppercase tracking-wider text-sky-300 font-bold px-2 pt-1 m-0">
                      {grp.label}
                    </p>
                    {grp.items.map((it) => (
                      <Link
                        key={it.to}
                        to={it.to}
                        className="block px-3 py-2 rounded-lg text-sm text-blue-100 hover:bg-white/10 no-underline"
                      >
                        {it.label}
                      </Link>
                    ))}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </header>

      {helpOpen && <HelpModal pathname={location.pathname} onClose={() => setHelpOpen(false)} />}
      {privOpen && <PrivacidadModal onClose={() => setPrivOpen(false)} />}
    </>
  );
}
