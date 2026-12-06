import { useEffect, useState } from "react";
import { FileDown, FileSpreadsheet, CloudUpload, Filter } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Reporte() {
  const { puedeGestionar } = useAuth();
  const [stats, setStats] = useState(null);
  const [filtros, setFiltros] = useState({
    desde: "",
    hasta: "",
    anio: "",
    claustro: "",
    tipo_reunion: "",
  });
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(filtros).filter(([, v]) => v !== "")
      );
      const res = await api.get("/estadisticas/dashboard", { params: cleanParams });
      setStats(res.data);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const queryString = () => {
    const p = new URLSearchParams();
    Object.entries(filtros).forEach(([k, v]) => {
      if (v) p.set(k, v);
    });
    return p.toString();
  };

  const exportar = (formato, tipo = "general") => {
    const qs = queryString();
    const url = `/estadisticas/exportar?formato=${formato}&tipo=${tipo}${qs ? `&${qs}` : ""}`;
    descargarArchivo(url, `reporte_${tipo}.${formato}`);
  };

  const subirDrive = async () => {
    try {
      const res = await api.post("/estadisticas/drive", { ...filtros, tipo: "general" });
      setMensaje(
        res.data?.driveUrl
          ? `Reporte subido a Google Drive: ${res.data.driveUrl}`
          : "Reporte PDF guardado en almacenamiento local."
      );
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const tot = stats?.totales || {};

  return (
    <LayoutAdmin
      title="Reportes y Estadísticas del Consejo"
      subtitle="Filtros dinámicos por fecha, año, claustro y tipo de reunión; exportación PDF, Excel y CSV"
      actions={
        <>
          <button onClick={() => exportar("pdf", "general")} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">
            <FileDown className="w-4 h-4" /> PDF General
          </button>
          <button onClick={() => exportar("xlsx", "general")} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold">
            <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
          </button>
          <button onClick={() => exportar("csv", "consejeros")} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 text-[#0a2558] text-xs font-semibold">
            CSV Consejeros
          </button>
          {puedeGestionar && (
            <button onClick={subirDrive} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">
              <CloudUpload className="w-4 h-4" /> Subir a Drive
            </button>
          )}
        </>
      }
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Desde</label>
          <input type="date" value={filtros.desde} onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Hasta</label>
          <input type="date" value={filtros.hasta} onChange={(e) => setFiltros({ ...filtros, hasta: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Año</label>
          <input type="number" placeholder="2026" value={filtros.anio} onChange={(e) => setFiltros({ ...filtros, anio: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Claustro</label>
          <select value={filtros.claustro} onChange={(e) => setFiltros({ ...filtros, claustro: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="">Todos</option>
            <option value="Docente">Docente</option>
            <option value="Estudiante">Estudiante</option>
            <option value="Graduado">Graduado</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tipo Reunión</label>
          <select value={filtros.tipo_reunion} onChange={(e) => setFiltros({ ...filtros, tipo_reunion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
            <option value="">Todas</option>
            <option value="Consejo">Consejo</option>
            <option value="Comision">Comisión</option>
          </select>
        </div>
        <button onClick={cargar} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">
          <Filter className="w-3.5 h-3.5" /> Aplicar Filtros
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-blue-100 p-4">
          <p className="text-xs text-slate-500 m-0">Reuniones</p>
          <p className="text-2xl font-extrabold text-[#0a2558] m-0 mt-1">{tot.total_reuniones ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-4">
          <p className="text-xs text-slate-500 m-0">% Asistencia</p>
          <p className="text-2xl font-extrabold text-[#154696] m-0 mt-1">{tot.porcentaje_asistencia ?? 0}%</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-4">
          <p className="text-xs text-slate-500 m-0">% Temas Aprobados</p>
          <p className="text-2xl font-extrabold text-sky-700 m-0 mt-1">{tot.porcentaje_aprobacion ?? 0}%</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-4">
          <p className="text-xs text-slate-500 m-0">Actas / Disposiciones</p>
          <p className="text-2xl font-extrabold text-[#0a2558] m-0 mt-1">
            {tot.total_actas ?? 0} / {tot.total_disposiciones ?? 0}
          </p>
        </div>
      </div>

      {/* Botones especificos por reporte */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => exportar("pdf", "consejeros")} className="px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-semibold text-[#0a2558] hover:bg-blue-50">
          Descargar Reporte Consejeros (PDF)
        </button>
        <button onClick={() => exportar("pdf", "comisiones")} className="px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-semibold text-[#0a2558] hover:bg-blue-50">
          Descargar Reporte Comisiones (PDF)
        </button>
        <button onClick={() => exportar("pdf", "votaciones")} className="px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-semibold text-[#0a2558] hover:bg-blue-50">
          Descargar Reporte Votaciones (PDF)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3 bg-[#0a2558] text-white text-sm font-bold">
            Asistencia por Consejero
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-blue-50 text-[#0a2558]">
                <tr>
                  <th className="px-4 py-2.5">Consejero</th>
                  <th className="px-4 py-2.5">Claustro</th>
                  <th className="px-4 py-2.5">Presentes</th>
                  <th className="px-4 py-2.5">Ausentes</th>
                  <th className="px-4 py-2.5">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {(stats?.asistencia_consejeros || []).map((a) => (
                  <tr key={a.ID_Consejero}>
                    <td className="px-4 py-2.5 font-semibold text-[#0a2558]">{a.nombre}</td>
                    <td className="px-4 py-2.5">{a.claustro}</td>
                    <td className="px-4 py-2.5 font-bold text-[#154696]">{a.presentes}</td>
                    <td className="px-4 py-2.5">{a.ausentes}</td>
                    <td className="px-4 py-2.5">{a.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3 bg-[#154696] text-white text-sm font-bold">
            Expedientes por Comisión
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-blue-50 text-[#0a2558]">
                <tr>
                  <th className="px-4 py-2.5">Comisión</th>
                  <th className="px-4 py-2.5">Total</th>
                  <th className="px-4 py-2.5">Con Despacho</th>
                  <th className="px-4 py-2.5">Aprobados</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {(stats?.expedientes_por_comision || []).map((c, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2.5 font-semibold text-[#0a2558]">{c.comision}</td>
                    <td className="px-4 py-2.5">{c.total_expedientes}</td>
                    <td className="px-4 py-2.5">{c.con_despacho}</td>
                    <td className="px-4 py-2.5 font-bold text-[#154696]">{c.aprobados}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </LayoutAdmin>
  );
}
