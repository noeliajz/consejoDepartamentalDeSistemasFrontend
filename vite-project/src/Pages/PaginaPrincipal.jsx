import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FileText,
  CalendarDays,
  FolderOpen,
  Gavel,
  ArrowRight,
  Lock,
  Mail,
  Eye,
  EyeOff,
  X,
  ShieldCheck,
  Bell,
  GitBranch,
} from "lucide-react";
import NavbarHorizontal from "../Components/NavbarHorizontal";
import HelpModal from "../Components/HelpModal";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import logoUtn from "../assets/logo.png";

export default function PaginaPrincipal() {
  const navigate = useNavigate();
  const { iniciarSesion, estaAutenticado } = useAuth();
  const [activePage, setActivePage] = useState("inicio");
  const [busqueda, setBusqueda] = useState("");
  const [resumen, setResumen] = useState({
    metricas: { expedientes: 0, reuniones: 0, actasAprobadas: 0, disposiciones: 0 },
    expedientesRecientes: [],
    actasPublicas: [],
    reunionesRecientes: [],
  });
  const [modalLogin, setModalLogin] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Form modal login
  const [mail, setMail] = useState(() => localStorage.getItem("utn_remember_mail") || "");
  const [password, setPassword] = useState("");
  const [recordar, setRecordar] = useState(Boolean(localStorage.getItem("utn_remember_mail")));
  const [verPass, setVerPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loadingLogin, setLoadingLogin] = useState(false);

  useEffect(() => {
    api
      .get("/publico/resumen")
      .then((res) => {
        if (res.data) setResumen(res.data);
      })
      .catch(() => {});
  }, []);

  const handleLoginClick = () => {
    if (estaAutenticado) {
      navigate("/Dashboard");
      return;
    }
    setLoginError("");
    setModalLogin(true);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!mail.trim() || !password) {
      setLoginError("Ingresá tu correo institucional y contraseña.");
      return;
    }
    try {
      setLoadingLogin(true);
      const res = await api.post("/auth/login", { mail: mail.trim(), password });
      if (!res.data?.token) {
        setLoginError("El servidor no devolvió un token JWT válido. Reiniciá el backend actualizado.");
        return;
      }
      if (recordar) {
        localStorage.setItem("utn_remember_mail", mail.trim());
      } else {
        localStorage.removeItem("utn_remember_mail");
      }
      iniciarSesion(res.data.token, res.data.usuario);
      setModalLogin(false);
      navigate("/Dashboard");
    } catch (err) {
      setLoginError(getErrorMessage(err, "No se pudo iniciar sesión."));
    } finally {
      setLoadingLogin(false);
    }
  };

  const expFiltrados = (resumen.expedientesRecientes || []).filter((e) => {
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return (
      String(e.numeroExpediente || "").toLowerCase().includes(q) ||
      String(e.descripcion || "").toLowerCase().includes(q) ||
      String(e.categoria || "").toLowerCase().includes(q)
    );
  });

  const stats = [
    { label: "Expedientes registrados", value: resumen.metricas.expedientes, icon: FolderOpen },
    { label: "Sesiones del Consejo", value: resumen.metricas.reuniones, icon: CalendarDays },
    { label: "Actas aprobadas", value: resumen.metricas.actasAprobadas, icon: FileText },
    { label: "Disposiciones emitidas", value: resumen.metricas.disposiciones, icon: Gavel },
  ];

  const capacidades = [
    {
      titulo: "Trazabilidad de Expedientes",
      desc: "Seguimiento íntegro desde el ingreso en mesa hasta dictámenes de comisión, votación y disposición final.",
      icon: GitBranch,
    },
    {
      titulo: "Citaciones por WhatsApp y Email",
      desc: "Convocatorias automáticas con control reglamentario de 5 días hábiles de anticipación a consejeros activos.",
      icon: Bell,
    },
    {
      titulo: "Control Reglamentario y Actas",
      desc: "Registro de quórum, votaciones en sesión, actas oficiales en PDF y respaldo en Google Drive.",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-[#eef4fb] flex flex-col">
      <NavbarHorizontal
        activePage={activePage}
        onNavigate={setActivePage}
        onLoginClick={handleLoginClick}
        onSearch={(val) => {
          setBusqueda(val);
          if (val.trim()) setActivePage("expedientes");
        }}
        onHelpClick={() => setHelpOpen(true)}
      />

      {/* Hero Azul Institucional UTN FRT */}
      <section className="utn-gradient text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-blue-800/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-sky-300/30 rounded-full px-3.5 py-1 text-xs font-semibold text-sky-200">
              Universidad Tecnológica Nacional · Facultad Regional Tucumán
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Sistema de Gestión del Consejo Departamental de Sistemas
            </h1>
            <p className="text-blue-100 text-base sm:text-lg max-w-2xl leading-relaxed">
              Plataforma oficial para la gestión de expedientes, comisiones, órdenes del día,
              votaciones, actas, disposiciones y citaciones institucionales por WhatsApp y correo.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={handleLoginClick}
                className="flex items-center gap-2 bg-[#1d63dc] hover:bg-[#2563eb] text-white font-semibold px-6 py-3 rounded-xl shadow-lg transition-colors"
              >
                {estaAutenticado ? "Ir al Panel de Gestión" : "Ingresar al Sistema"}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActivePage("expedientes")}
                className="bg-white/10 hover:bg-white/20 border border-blue-300/30 text-white font-semibold px-5 py-3 rounded-xl transition-colors"
              >
                Consultar Portal Público
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="bg-white/10 backdrop-blur-xs border border-blue-300/25 rounded-2xl p-6 w-full max-w-sm text-center">
              <div className="w-20 h-20 mx-auto bg-white rounded-2xl p-2.5 shadow-md mb-4 flex items-center justify-center">
                <img src={logoUtn} alt="UTN FRT" className="w-full h-full object-contain" />
              </div>
              <p className="text-sm font-bold text-white mb-1">
                Departamento de Ingeniería en Sistemas de Información
              </p>
              <p className="text-xs text-sky-200 mb-4">
                Composición reglamentaria: 1 Director · 5 Docentes · 3 Estudiantes · 2 Graduados
              </p>
              <div className="grid grid-cols-2 gap-2 text-left">
                {stats.map((st, idx) => (
                  <div key={idx} className="bg-[#071b42]/70 rounded-xl p-2.5 border border-blue-700/50">
                    <p className="text-lg font-extrabold text-sky-300 m-0">{st.value}</p>
                    <p className="text-[11px] text-blue-100 m-0 leading-tight">{st.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contenido Dinamico segun Tab Publico */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 flex-1 space-y-8">
        {activePage === "inicio" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {capacidades.map((c, idx) => {
                const Icon = c.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-blue-100 p-6 shadow-xs hover:shadow-md transition-shadow"
                  >
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#154696] flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-[#0a2558] mb-2">{c.titulo}</h3>
                    <p className="text-sm text-slate-600 m-0 leading-relaxed">{c.desc}</p>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {(activePage === "inicio" || activePage === "expedientes") && (
          <section className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-[#0a2558] text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h2 className="text-base font-bold m-0">Expedientes Recientes (Consulta Pública)</h2>
              <span className="text-xs text-sky-200">
                Mostrando {expFiltrados.length} registro(s)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-blue-50 text-[#0a2558] text-xs uppercase">
                  <tr>
                    <th className="px-5 py-3">N° Expediente</th>
                    <th className="px-5 py-3">Descripción</th>
                    <th className="px-5 py-3">Categoría</th>
                    <th className="px-5 py-3">Estado</th>
                    <th className="px-5 py-3">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50">
                  {expFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                        No hay expedientes públicos para mostrar.
                      </td>
                    </tr>
                  ) : (
                    expFiltrados.map((exp) => (
                      <tr key={exp.ID_Expediente} className="hover:bg-blue-50/40">
                        <td className="px-5 py-3 font-semibold text-[#154696]">
                          {exp.numeroExpediente || `#${exp.ID_Expediente}`}
                        </td>
                        <td className="px-5 py-3 text-slate-700">{exp.descripcion}</td>
                        <td className="px-5 py-3 capitalize text-slate-600">{exp.categoria}</td>
                        <td className="px-5 py-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#0a2558]">
                            {exp.estado}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-500">{exp.fechaCreacion || "-"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activePage === "actas" || activePage === "reuniones") && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-[#0a2558] text-white">
                <h2 className="text-base font-bold m-0">Actas Públicas Aprobadas</h2>
              </div>
              <div className="p-5 space-y-3">
                {(resumen.actasPublicas || []).length === 0 ? (
                  <p className="text-sm text-slate-500">No hay actas aprobadas publicadas aún.</p>
                ) : (
                  resumen.actasPublicas.map((a) => (
                    <div key={a.ID_Acta} className="flex items-center justify-between p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                      <div>
                        <p className="font-semibold text-[#0a2558] text-sm m-0">Acta N° {a.numeroActa}</p>
                        <p className="text-xs text-slate-500 m-0">Aprobada: {a.fechaAprobacion || "-"}</p>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-[#154696]">
                        {a.estadoTexto || "Aprobada"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-[#0a2558] text-white">
                <h2 className="text-base font-bold m-0">Reuniones del Consejo</h2>
              </div>
              <div className="p-5 space-y-3">
                {(resumen.reunionesRecientes || []).length === 0 ? (
                  <p className="text-sm text-slate-500">No hay reuniones registradas.</p>
                ) : (
                  resumen.reunionesRecientes.map((r) => (
                    <div key={r.ID_Reunion} className="flex items-center justify-between p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                      <div>
                        <p className="font-semibold text-[#0a2558] text-sm m-0">
                          {r.tipo} ({r.subtipo || "Ordinaria"}) — {r.fecha}
                        </p>
                        <p className="text-xs text-slate-500 m-0">{r.lugar || "Sala del Consejo"}</p>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-100 text-[#0a2558]">
                        {r.estado}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="bg-[#0a2558] text-blue-100 py-5 px-4 text-center text-xs border-t border-blue-800">
        © {new Date().getFullYear()} Consejo Departamental de Ingeniería en Sistemas de Información — UTN Facultad Regional Tucumán
      </footer>

      {/* Modal Login */}
      {modalLogin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-blue-100 w-full max-w-md overflow-hidden">
            <div className="bg-[#0a2558] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src={logoUtn} alt="UTN" className="w-7 h-7 bg-white rounded p-0.5 object-contain" />
                <div>
                  <h3 className="text-base font-bold m-0">Acceso Institucional</h3>
                  <p className="text-[11px] text-sky-200 m-0">Consejo Departamental UTN-FRT</p>
                </div>
              </div>
              <button onClick={() => setModalLogin(false)} className="text-blue-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
              {loginError && (
                <div className="bg-blue-50 border border-blue-300 text-[#0a2558] text-xs font-medium rounded-xl p-3">
                  {loginError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={mail}
                    onChange={(e) => setMail(e.target.value)}
                    placeholder="usuario@frt.utn.edu.ar"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#154696] focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={verPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 focus:border-[#154696] focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setVerPass(!verPass)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {verPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recordar}
                    onChange={(e) => setRecordar(e.target.checked)}
                    className="rounded border-slate-300 text-[#154696]"
                  />
                  Recordar correo
                </label>
                <Link
                  to="/OlvidarContrasenia"
                  onClick={() => setModalLogin(false)}
                  className="text-[#154696] font-semibold hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loadingLogin}
                className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm transition-colors disabled:opacity-60"
              >
                {loadingLogin ? "Verificando..." : "Iniciar sesión"}
              </button>

              <p className="text-center text-xs text-slate-500 m-0">
                ¿No tenés cuenta?{" "}
                <Link
                  to="/Registro"
                  onClick={() => setModalLogin(false)}
                  className="text-[#154696] font-semibold hover:underline"
                >
                  Registrate acá
                </Link>
              </p>
            </form>
          </div>
        </div>
      )}

      {helpOpen && <HelpModal pathname="/Dashboard" onClose={() => setHelpOpen(false)} />}
    </div>
  );
}
