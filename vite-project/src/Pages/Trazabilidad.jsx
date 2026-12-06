import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { GitBranch, FileDown, FileSpreadsheet, Paperclip, Scale } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";

export default function Trazabilidad() {
  const [searchParams] = useSearchParams();
  const [expedientes, setExpedientes] = useState([]);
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

  const exp = traza?.expediente;

  return (
    <LayoutAdmin
      title="Trazabilidad Completa de Expedientes"
      subtitle="Historial real desde mesa de entradas, comisiones, dictámenes, votaciones, actas y disposiciones (RF-TRAZ-02/03)"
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
      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5">
        <label className="block text-xs font-semibold text-slate-700 mb-1">Seleccionar Expediente</label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full sm:w-96 px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          {expedientes.map((e) => (
            <option key={e.ID_Expediente} value={e.ID_Expediente}>
              {e.numeroExpediente || `#${e.ID_Expediente}`} — {e.descripcion?.slice(0, 60)} ({e.estado})
            </option>
          ))}
        </select>
      </div>

      {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}

      {exp && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Linea de tiempo oficial */}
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

          {/* Dictamenes y Adjuntos */}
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
