import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Mail, ArrowLeft } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import logoUtn from "../assets/logo.png";

export default function OlvidarContrasenia() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1);
  const [mail, setMail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [codigoDev, setCodigoDev] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const solicitarCodigo = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    if (!mail.trim()) {
      setError("Ingresá tu correo electrónico institucional.");
      return;
    }
    try {
      setLoading(true);
      const res = await api.post("/auth/forgot-password", { mail: mail.trim() });
      setMensaje(res.data?.mensaje || "Código enviado.");
      if (res.data?.codigo_temporal_dev) {
        setCodigoDev(res.data.codigo_temporal_dev);
      }
      setPaso(2);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const restablecer = async (e) => {
    e.preventDefault();
    setError("");
    if (!codigo.trim() || nuevaPassword.length < 6) {
      setError("Ingresá el código de 6 dígitos y una nueva contraseña (mínimo 6 caracteres).");
      return;
    }
    try {
      setLoading(true);
      const res = await api.post("/auth/reset-password", {
        mail: mail.trim(),
        codigo: codigo.trim(),
        nueva_password: nuevaPassword,
      });
      alert(res.data?.mensaje || "Contraseña actualizada.");
      navigate("/Login");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen utn-gradient flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-blue-200 w-full max-w-md overflow-hidden">
        <div className="bg-[#0a2558] px-6 py-5 flex items-center gap-3 text-white">
          <div className="w-10 h-10 bg-white rounded-xl p-1.5 flex items-center justify-center">
            <img src={logoUtn} alt="UTN FRT" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-base font-bold m-0">Recuperar Contraseña</h1>
            <p className="text-xs text-sky-200 m-0">Consejo Departamental UTN-FRT</p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-blue-50 border border-blue-300 text-[#0a2558] text-xs font-medium rounded-xl p-3">
              {error}
            </div>
          )}
          {mensaje && (
            <div className="bg-sky-50 border border-sky-200 text-[#0a2558] text-xs rounded-xl p-3">
              {mensaje}
              {codigoDev && (
                <p className="mt-1 font-bold text-[#154696] m-0">
                  Código temporal generado (sin SMTP activo): {codigoDev}
                </p>
              )}
            </div>
          )}

          {paso === 1 ? (
            <form onSubmit={solicitarCodigo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo registrado
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={mail}
                    onChange={(e) => setMail(e.target.value)}
                    placeholder="usuario@frt.utn.edu.ar"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm"
              >
                {loading ? "Enviando..." : "Enviar código de recuperación"}
              </button>
            </form>
          ) : (
            <form onSubmit={restablecer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Código de verificación
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="123456"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nueva contraseña
                </label>
                <input
                  type="password"
                  value={nuevaPassword}
                  onChange={(e) => setNuevaPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm"
              >
                {loading ? "Actualizando..." : "Restablecer contraseña"}
              </button>
            </form>
          )}

          <div className="text-center">
            <Link to="/Login" className="inline-flex items-center gap-1 text-xs text-[#154696] font-semibold hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> Volver a Iniciar sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
