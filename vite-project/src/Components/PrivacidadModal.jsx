import { useState } from "react";
import { Shield, Download, UserX, X } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function PrivacidadModal({ onClose }) {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const exportarMisDatos = async () => {
    setErr("");
    setMsg("");
    try {
      setLoading(true);
      const res = await api.get("/usuarios/mis-datos");
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mis_datos_utn_ley27457_${usuario?.ID_Usuario || "usuario"}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setMsg("Archivo JSON de portabilidad descargado correctamente (Ley 27.457).");
    } catch (e) {
      setErr(getErrorMessage(e, "No se pudieron exportar tus datos."));
    } finally {
      setLoading(false);
    }
  };

  const solicitarOlvido = async () => {
    setErr("");
    setMsg("");
    const ok = window.confirm(
      "¿Solicitar la anonimización de tus datos personales conforme a la Ley 27.457?\n" +
      "Tu nombre, correo y celular serán anonimizados y tu sesión se cerrará, preservando la integridad institucional de actas y votaciones (retención 10 años)."
    );
    if (!ok) return;
    try {
      setLoading(true);
      await api.post("/usuarios/derecho-olvido", { confirmar: true });
      cerrarSesion();
      onClose();
      navigate("/Login");
    } catch (e) {
      setErr(getErrorMessage(e, "No se pudo procesar la anonimización."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-blue-100 max-w-lg w-full overflow-hidden">
        <div className="bg-[#0a2558] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-emerald-300" />
            <h3 className="text-base font-bold m-0">Privacidad y Datos Personales (Ley 27.457)</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-blue-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-600 m-0 leading-relaxed">
            Conforme a la <strong>Ley 27.457 de Protección de Datos Personales (RNF-LEGAL-01)</strong> y la retención documental
            institucional de 10 años (<strong>RNF-LEGAL-04</strong>), podés ejercer tus derechos de portabilidad y anonimización:
          </p>

          {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{msg}</div>}
          {err && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">{err}</div>}

          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#0a2558] m-0">Portabilidad de Datos</p>
              <p className="text-xs text-slate-600 m-0">Descargá una copia en JSON de tu perfil, asistencias, licencias y votaciones.</p>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={exportarMisDatos}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold shrink-0 disabled:opacity-60"
            >
              <Download className="w-4 h-4" /> Exportar JSON
            </button>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-amber-900 m-0">Derecho al Olvido (Anonimización)</p>
              <p className="text-xs text-amber-800 m-0">Anonimizá tus datos identificatorios manteniendo la validez legal de actas históricas.</p>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={solicitarOlvido}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold shrink-0 disabled:opacity-60"
            >
              <UserX className="w-4 h-4" /> Anonimizar
            </button>
          </div>

          <div className="flex justify-end pt-1">
            <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
