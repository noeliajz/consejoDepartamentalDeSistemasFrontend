import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { GitBranch, FileDown, FileSpreadsheet, Paperclip, Scale, Search } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { LIMITS } from "../utils/validators";

export default function Trazabilidad() {
  const [searchParams] = useSearchParams();
  const [expedientes, setExpedientes] = useState([]);
  const [codigoBusqueda, setCodigoBusqueda] = useState("");
  const [selectedId, setSelectedId] = useState(searchParams.get("exp") || "");
  const [traza, setTraza] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/expedientes")
      .then((res) => {
        const list = res.data || [];
        setExpedientes(list);
        if (!selectedId && list.length > 0) {
          setSelectedId(String(list[0].ID_Expediente));
        }
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    api
      .get(`/expedientes/${selectedId}/trazabilidad`)
      .then((res) => {
        setTraza(res.data);
        setError("");
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [selectedId]);

  // CU-08 / RF-TRAZ-01: búsqueda directa por código / número de expediente
  const buscarPorCodigo = (e) => {
    e.preventDefault();
    const q = codigoBusqueda.trim().toLowerCase();
    if (!q) {
      setError("Ingresá un código o número de expediente para buscar.");
      return;
    }
    const found = expedientes.find(
      (ex) =>
        String(ex.numeroExpediente || "").toLowerCase().includes(q) ||
        String(ex.ID_Expediente) === q
    );
    if (!found) {
      setTraza(null);
      setError("No se encontró el expediente.");
      return;
    }
    setError("");
    setSelectedId(String(found.ID_Expediente));
  };

  const exp = traza?.expediente;

  return (
    <LayoutAdmin
      title="Trazabilidad Completa de Expedientes"
      subtitle="Seguimiento en tiempo real desde mesa de entradas, comisiones, dictámenes, votaciones, actas y disposiciones (RF-TRAZ-01/02/03)"
      actions={
        selectedId && (
          <>
            <button
              onClick={() => descargarArchivo(`/expedientes/${selectedId}/trazabilidad/exportar?formato=pdf`, `Trazabilidad_Exp_${selectedId}.pdf`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold"
            >
              <FileDown className="w-4 h-4" /> Exportar PDF
            </button>
            <button
              onClick={() => descargarArchivo(`/expedientes/${selectedId}/trazabilidad/exportar?formato=xlsx`, `Trazabilidad_Exp_${selectedId}.xlsx`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold"
            >
              <FileSpreadsheet className="w-4 h-4" /> Exportar Excel
            </button>
          </>
        )
      }
    >
      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
        <form onSubmit={buscarPorCodigo} className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Buscar por código de expediente (CU-08)</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                maxLength={LIMITS.numeroExpediente}
                value={codigoBusqueda}
                onChange={(e) => setCodigoBusqueda(e.target.value)}
                placeholder="Ej. EXP-2026-001"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#154696]"
              />
            </div>
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold h-[38px]">
            Buscar
          </button>
        </form>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">O seleccionar expediente de la lista</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {expedientes.map((e) => (
              <option key={e.ID_Expediente} value={e.ID_Expediente}>
                {e.numeroExpediente || `#${e.ID_Expediente}`} — {e.descripcion?.slice(0, 60)} ({e.estado})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs font-semibold text-red-900">{error}</div>}

      {exp && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between">
              <span className="text-sm font-bold flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-sky-300" /> Línea de Tiempo ({traza.historial?.length || 0} eventos)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#1d63dc] font-semibold">
                {exp.estado}
              </span>
            </div>
            <div className="p-5 space-y-4">
              {(traza.historial || []).map((h) => (
                <div key={h.ID_Historial} className="relative pl-6 border-l-2 border-blue-200 pb-2">
                  <span className="w-3 h-3 rounded-full bg-[#154696] absolute -left-[7px] top-1" />
                  <p className="text-xs font-bold text-[#0a2558] m-0">
                    {h.estadoAnterior ? `${h.estadoAnterior} → ` : ""}{h.estadoNuevo}
                  </p>
                  <p className="text-xs text-slate-600 m-0 mt-0.5">{h.motivo || "-"}</p>
                  <p className="text-[11px] text-slate-400 m-0 mt-0.5">
                    {String(h.fecha)} · Usuario: {h.usuarioNombre || "Sistema"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 bg-[#154696] text-white">
                <h2 className="text-sm font-bold m-0 flex items-center gap-2">
                  <Scale className="w-4 h-4" /> Dictámenes de Comisión
                </h2>
              </div>
              <div className="p-4 space-y-2.5">
                {(traza.dictamenes || []).length === 0 ? (
                  <p className="text-xs text-slate-500 m-0">Sin dictámenes emitidos.</p>
                ) : (
                  traza.dictamenes.map((d) => (
                    <div key={d.ID_Dictamen} className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs">
                      <p className="font-bold text-[#0a2558] m-0">{d.resultado} · {String(d.fecha)}</p>
                      <p className="text-slate-600 m-0 mt-1">{d.descripcion}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 bg-[#0a2558] text-white">
                <h2 className="text-sm font-bold m-0 flex items-center gap-2">
                  <Paperclip className="w-4 h-4" /> Adjuntos y Documentación
                </h2>
              </div>
              <div className="p-4 space-y-2">
                {(traza.adjuntos || []).length === 0 ? (
                  <p className="text-xs text-slate-500 m-0">Sin archivos adjuntos.</p>
                ) : (
                  traza.adjuntos.map((a) => (
                    <div key={a.ID_Adjunto} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-blue-50/50 border border-blue-100">
                      <span className="font-semibold text-[#0a2558] truncate">{a.nombreOriginal}</span>
                      <span className="px-2 py-0.5 rounded bg-white text-[#154696] border border-blue-100">{a.tipo}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </LayoutAdmin>
  );
}
