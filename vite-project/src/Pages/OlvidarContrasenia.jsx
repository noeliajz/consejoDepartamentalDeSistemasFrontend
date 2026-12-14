import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { KeyRound, Mail, ArrowLeft } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import logoUtn from "../assets/logo.png";
import { FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  LIMITS,
  extractApiFieldErrors,
  hasErrors,
  validateEmail,
  validatePasswordPolicy,
} from "../utils/validators";

export default function OlvidarContrasenia() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [paso, setPaso] = useState(1);
  const [mail, setMail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [mensaje, setMensaje] = useState("");
  const [codigoDev, setCodigoDev] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // RF-SYA-02 / RNF-SEG-04: soporte de enlace directo enviado al correo
  useEffect(() => {
    const qMail = searchParams.get("mail");
    const qCod = searchParams.get("codigo");
    if (qMail && qCod) {
      setMail(qMail);
      setCodigo(qCod);
      setPaso(2);
      setMensaje("Enlace de recuperación verificado. Ingresá tu nueva contraseña.");
    }
  }, [searchParams]);

  const solicitarCodigo = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    const errMail = validateEmail(mail, true);
    setFieldErrors({ mail: errMail });
    if (errMail) return;

    try {
      setLoading(true);
      const res = await api.post("/auth/forgot-password", { mail: mail.trim() });
      setMensaje(res.data?.mensaje || "Enlace y código enviados.");
      if (res.data?.codigo_temporal_dev) {
        setCodigoDev(res.data.codigo_temporal_dev);
      }
      setPaso(2);
    } catch (err) {
      setFieldErrors((prev) => ({ ...prev, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const restablecer = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      mail: validateEmail(mail, true),
      codigo: !codigo.trim()
        ? "Ingresá el código de verificación."
        : codigo.trim().length < 6 || codigo.trim().length > 20
        ? "El código debe tener entre 6 y 20 caracteres."
        : "",
      nueva_password: validatePasswordPolicy(nuevaPassword, true),
      confirmPassword: !confirmPassword
        ? "Confirmá tu nueva contraseña."
        : confirmPassword !== nuevaPassword
        ? "Las contraseñas no coinciden."
        : "",
    };
    setFieldErrors(errs);
    if (hasErrors(errs)) return;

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
      setFieldErrors((prev) => ({ ...prev, ...extractApiFieldErrors(err) }));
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
            <div className="bg-red-50 border border-red-300 text-red-900 text-xs font-medium rounded-xl p-3">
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
            <form onSubmit={solicitarCodigo} noValidate className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo registrado *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    maxLength={LIMITS.mail}
                    value={mail}
                    onChange={(e) => {
                      setMail(e.target.value);
                      setFieldErrors((p) => ({ ...p, mail: validateEmail(e.target.value, true) }));
                    }}
                    placeholder="usuario@frt.utn.edu.ar"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border outline-none text-sm ${
                      fieldErrors.mail ? "border-red-500 bg-red-50/40" : "border-slate-300 focus:border-[#154696]"
                    }`}
                  />
                </div>
                <FieldError message={fieldErrors.mail} />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm"
              >
                {loading ? "Enviando..." : "Enviar enlace y código de recuperación"}
              </button>
            </form>
          ) : (
            <form onSubmit={restablecer} noValidate className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Código de verificación *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    maxLength={20}
                    value={codigo}
                    onChange={(e) => {
                      setCodigo(e.target.value);
                      setFieldErrors((p) => ({ ...p, codigo: "" }));
                    }}
                    placeholder="123456"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl border outline-none text-sm ${
                      fieldErrors.codigo ? "border-red-500 bg-red-50/40" : "border-slate-300 focus:border-[#154696]"
                    }`}
                  />
                </div>
                <FieldError message={fieldErrors.codigo} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nueva contraseña *
                </label>
                <input
                  type="password"
                  maxLength={LIMITS.passwordMax}
                  value={nuevaPassword}
                  onChange={(e) => {
                    setNuevaPassword(e.target.value);
                    setFieldErrors((p) => ({
                      ...p,
                      nueva_password: validatePasswordPolicy(e.target.value, true),
                    }));
                  }}
                  placeholder="Mín. 8 car., mayúscula, minúscula, número y símbolo"
                  className={inputClass(fieldErrors.nueva_password)}
                />
                <FieldError message={fieldErrors.nueva_password} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirmar nueva contraseña *
                </label>
                <input
                  type="password"
                  maxLength={LIMITS.passwordMax}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setFieldErrors((p) => ({
                      ...p,
                      confirmPassword: e.target.value !== nuevaPassword ? "Las contraseñas no coinciden." : "",
                    }));
                  }}
                  className={inputClass(fieldErrors.confirmPassword)}
                />
                <FieldError message={fieldErrors.confirmPassword} />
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
