import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderOpen,
  CalendarDays,
  Users,
  FileText,
  Gavel,
  Bell,
  AlertTriangle,
  ArrowRight,
  GitBranch,
  CheckCircle2,
} from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { usuario, puedeGestionar, puedeVerConsejeros } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cerradas, setCerradas] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        setLoading(true);
        const res = await api.get("/dashboard");
        setData(res.data);
      } catch (err) {
        setError(getErrorMessage(err, "No se pudieron cargar las métricas del panel."));
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  const metricas = data?.metricas || {};
  const alertas = (data?.alertas || []).filter((_, i) => !cerradas.includes(i));
  const prox = data?.proximaReunion;

  const cards = [
    {
      label: "Expedientes Totales",
      value: metricas.expedientesTotales ?? 0,
      sub: `${metricas.expedientesSemana ?? 0} ingresados esta semana`,
      to: "/Expediente",
      icon: FolderOpen,
    },
    {
      label: "Consejeros Activos",
      value: metricas.consejerosActivos ?? 0,
      sub: `${metricas.consejerosLicencia ?? 0} con licencia vigente · ${metricas.consejerosBaja ?? 0} baja(s)`,
      to: puedeVerConsejeros ? "/Consejero" : "/Constitucion",
      icon: Users,
    },
    {
      label: "Reuniones Ordinarias (Año)",
      value: `${metricas.reunionesOrdinariasAnio ?? 0} / ${metricas.limiteOrdinariasAnio ?? 8}`,
      sub: "Límite anual reglamentario",
      to: "/Reunion",
      icon: CalendarDays,
    },
    {
      label: "Actas y Disposiciones",
      value: `${metricas.actasTotales ?? 0} / ${metricas.disposicionesTotales ?? 0}`,
      sub: `${metricas.actasBorrador ?? 0} acta(s) en borrador`,
      to: "/Acta",
      icon: FileText,
    },
  ];

  return (
    <LayoutAdmin
      title={`Bienvenido/a, ${usuario?.nombre || "Usuario"}`}
      subtitle="Panel de Control — Consejo Departamental de Ingeniería en Sistemas (UTN · FRT)"
      actions={
        puedeGestionar && (
          <>
            <Link
              to="/NuevoExpediente"
              className="px-3.5 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold no-underline"
            >
              + Nuevo Expediente
            </Link>
            <Link
              to="/NuevaReunion"
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold no-underline"
            >
              + Nueva Reunión
            </Link>
            <Link
              to="/Notificacion"
              className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0a2558] text-xs font-semibold no-underline flex items-center gap-1.5"
            >
              <Bell className="w-3.5 h-3.5" /> Notificar por WhatsApp
            </Link>
          </>
        )
      }
    >
      {error && (
        <div className="mb-5 bg-blue-50 border border-blue-300 text-[#0a2558] rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Alertas dinámicas del sistema */}
      {alertas.length > 0 && (
        <div className="space-y-2.5 mb-6">
          {alertas.map((al, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 border text-sm ${
                al.tipo === "error"
                  ? "bg-blue-950 text-white border-blue-900"
                  : al.tipo === "warning"
                  ? "bg-sky-50 text-[#0a2558] border-sky-300"
                  : "bg-blue-50 text-[#154696] border-blue-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{al.mensaje}</span>
              </div>
              <button
                onClick={() => setCerradas((prev) => [...prev, idx])}
                className="text-xs underline opacity-80 hover:opacity-100 shrink-0"
              >
                Ocultar
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tarjetas métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <Link
              key={idx}
              to={c.to}
              className="bg-white rounded-2xl border border-blue-100 p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition-all no-underline group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 m-0">{c.label}</p>
                  <p className="text-2xl font-extrabold text-[#0a2558] mt-1 mb-1">
                    {loading ? "..." : c.value}
                  </p>
                  <p className="text-xs text-sky-700 m-0">{c.sub}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#154696] group-hover:bg-[#154696] group-hover:text-white transition-colors flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ultimos expedientes */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between">
            <h2 className="text-sm font-bold m-0">Últimos Expedientes</h2>
            <Link to="/Expediente" className="text-xs text-sky-200 hover:text-white flex items-center gap-1 no-underline">
              Ver todos <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-blue-50">
            {(data?.ultimosExpedientes || []).length === 0 ? (
              <p className="p-5 text-sm text-slate-500 m-0">Sin expedientes registrados.</p>
            ) : (
              data.ultimosExpedientes.map((exp) => (
                <div key={exp.ID_Expediente} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-blue-50/40">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0a2558] truncate m-0">
                      {exp.numeroExpediente || `#${exp.ID_Expediente}`} — {exp.descripcion}
                    </p>
                    <p className="text-xs text-slate-500 m-0">
                      {exp.comision_nombre || "Sin comisión"} · {exp.fechaCreacion || "-"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#0a2558]">
                      {exp.estado}
                    </span>
                    <Link
                      to={`/Trazabilidad?exp=${exp.ID_Expediente}`}
                      title="Ver trazabilidad"
                      className="p-1.5 rounded-lg text-[#154696] hover:bg-blue-100"
                    >
                      <GitBranch className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Proxima reunion + Orden del dia + Estados */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-[#154696] text-white flex items-center justify-between">
              <h2 className="text-sm font-bold m-0">Sesión Destacada</h2>
              <Link to="/Reunion" className="text-xs text-sky-200 hover:text-white no-underline">
                Ir a Reuniones
              </Link>
            </div>
            <div className="p-5">
              {prox ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0a2558]">
                      {prox.tipo} · {prox.subtipo || "Ordinaria"}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-[#0a2558]">
                      {prox.estado}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 m-0">
                    Fecha: <strong>{prox.fecha}</strong> · Lugar: <strong>{prox.lugar}</strong>
                  </p>
                  <p className="text-xs text-slate-500 m-0">
                    Quórum: {prox.quorumPresente ?? 0} / {prox.quorumRequerido ?? 0}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <Link
                      to={`/VerReunion/${prox.ID_Reunion}`}
                      className="px-3 py-1.5 rounded-lg bg-[#0a2558] text-white text-xs font-semibold no-underline"
                    >
                      Abrir Sesión
                    </Link>
                    {puedeGestionar && (
                      <Link
                        to="/Notificacion"
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#154696] border border-blue-200 text-xs font-semibold no-underline"
                      >
                        Citar Consejeros
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 m-0">No hay reuniones registradas.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-[#0a2558] text-white">
              <h2 className="text-sm font-bold m-0">Resumen de Estados (Expedientes)</h2>
            </div>
            <div className="p-5 space-y-2.5">
              {(data?.estadosExpedientes || []).map((st, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#154696]" />
                    {st.estado || "Sin estado"}
                  </span>
                  <span className="font-bold text-[#0a2558] bg-blue-50 px-2.5 py-0.5 rounded-full text-xs">
                    {st.cantidad}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-blue-50 flex justify-between text-xs text-slate-500">
                <Link to="/Disposicion" className="text-[#154696] font-semibold no-underline flex items-center gap-1">
                  <Gavel className="w-3.5 h-3.5" /> Ver Disposiciones
                </Link>
                <Link to="/Reporte" className="text-[#154696] font-semibold no-underline">
                  Ir a Reportes →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LayoutAdmin>
  );
}
