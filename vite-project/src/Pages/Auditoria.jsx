import { useEffect, useState } from "react";
import { ShieldCheck, Save } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Auditoria() {
  const { esAdmin } = useAuth();
  const [logs, setLogs] = useState([]);
  const [params, setParams] = useState([]);
  const [entidad, setEntidad] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const [rLogs, rParams] = await Promise.all([
        api.get("/audit-logs", { params: { entidad: entidad || undefined, limit: 100 } }),
        api.get("/parametros"),
      ]);
      setLogs(rLogs.data || []);
      setParams(rParams.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, [entidad]);

  const updateParamLocal = (clave, valor) => {
    setParams((prev) => prev.map((p) => (p.clave === clave ? { ...p, valor } : p)));
  };

  const guardarParametros = async () => {
    try {
      await api.put("/parametros", { parametros: params });
      setMensaje("Parámetros operativos guardados correctamente.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Auditoría del Sistema y Parámetros Operativos"
      subtitle="Registro inalterable de operaciones (RF-SYA-01) y configuración reglamentaria (RF-SYA-03)"
    >
      {mensaje && (
        <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">
          {mensaje}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between">
            <span className="text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-300" /> Parámetros Reglamentarios
            </span>
            {esAdmin && (
              <button
                onClick={guardarParametros}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#1d63dc] text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" /> Guardar
              </button>
            )}
          </div>
          <div className="p-4 space-y-3">
            {params.map((p) => (
              <div key={p.clave} className="border border-blue-100 rounded-xl p-3 bg-blue-50/40">
                <label className="block text-xs font-bold text-[#0a2558]">{p.clave}</label>
                <p className="text-[11px] text-slate-500 mt-0.5 mb-2">{p.descripcion}</p>
                <input
                  disabled={!esAdmin}
                  value={p.valor}
                  onChange={(e) => updateParamLocal(p.clave, e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#154696] text-white flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Historial de Auditoría ({logs.length})</span>
            <select
              value={entidad}
              onChange={(e) => setEntidad(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-white text-[#0a2558] text-xs font-semibold"
            >
              <option value="">Todas las entidades</option>
              <option value="auth">auth</option>
              <option value="usuario">usuario</option>
              <option value="consejero">consejero</option>
              <option value="expediente">expediente</option>
              <option value="reunion">reunion</option>
              <option value="votacion">votacion</option>
              <option value="acta">acta</option>
              <option value="disposicion">disposicion</option>
              <option value="notificacion">notificacion</option>
            </select>
          </div>
          <div className="max-h-[600px] overflow-y-auto divide-y divide-blue-50">
            {logs.map((l) => (
              <div key={l.ID_Log} className="p-3.5 text-xs hover:bg-blue-50/30">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0a2558]">{l.accion}</span>
                  <span className="text-slate-400">{String(l.fecha)}</span>
                </div>
                <p className="text-slate-600 m-0 mt-0.5">
                  Entidad: <strong>{l.entidad}</strong> {l.entidadId ? `#${l.entidadId}` : ""} · Usuario:{" "}
                  <strong>{l.usuarioNombre}</strong> ({l.rol})
                </p>
                {l.detalle && <p className="text-slate-500 m-0 mt-1 break-all">{l.detalle}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </LayoutAdmin>
  );
}
