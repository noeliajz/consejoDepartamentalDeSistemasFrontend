import { useEffect, useState } from "react";
import { ShieldCheck, Save } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS } from "../utils/validators";

export default function Auditoria() {
  const { esAdmin } = useAuth();
  const [logs, setLogs] = useState([]);
  const [params, setParams] = useState([]);
  const [paramErrors, setParamErrors] = useState({});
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

  const validarParametro = (p) => {
    const val = String(p.valor ?? "").trim();
    if (!val) return "El valor es obligatorio.";
    if (val.length > LIMITS.parametroValor) return `Máximo ${LIMITS.parametroValor} caracteres.`;
    if (p.tipoDato === "int") {
      if (!/^\d+$/.test(val)) return "Debe ser un número entero positivo.";
      const n = Number(val);
      if (n < 1 || n > 365) return "El valor debe estar entre 1 y 365.";
    } else if (p.tipoDato === "json") {
      try {
        JSON.parse(val);
      } catch {
        return "Debe ser un objeto JSON válido.";
      }
    } else if (p.clave === "formatos_adjuntos_permitidos") {
      const exts = val.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
      if (!exts.length || exts.some((e) => !/^[a-z0-9]{2,10}$/.test(e))) {
        return "Ingresá extensiones separadas por coma (ej. pdf,docx,xlsx,jpg,png).";
      }
    }
    return "";
  };

  const updateParamLocal = (clave, valor) => {
    setParams((prev) =>
      prev.map((p) => {
        if (p.clave !== clave) return p;
        const nextP = { ...p, valor };
        setParamErrors((pe) => ({ ...pe, [clave]: validarParametro(nextP) }));
        return nextP;
      })
    );
  };

  const guardarParametros = async () => {
    const errs = {};
    for (const p of params) {
      const e = validarParametro(p);
      if (e) errs[p.clave] = e;
    }
    setParamErrors(errs);
    if (Object.keys(errs).length > 0) {
      setMensaje("Corregí los parámetros con error antes de guardar.");
      return;
    }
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
                  maxLength={LIMITS.parametroValor}
                  value={p.valor}
                  onChange={(e) => updateParamLocal(p.clave, e.target.value)}
                  className={inputClass(paramErrors[p.clave], "bg-white py-1.5")}
                />
                <FieldError message={paramErrors[p.clave]} />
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
