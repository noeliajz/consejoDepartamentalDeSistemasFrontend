import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, HelpCircle } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import logoUtn from "../assets/logo.png";
import { FieldError } from "../Components/FormFieldFeedback";
import HelpModal from "../Components/HelpModal";
import { LIMITS, extractApiFieldErrors, hasErrors, validateEmail } from "../utils/validators";

export default function Login() {
  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [verPass, setVerPass] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validarCampo = (name, val) => {
    let msg = "";
    if (name === "mail") {
      msg = validateEmail(val, true);
    } else if (name === "password") {
      if (!val) msg = "Debe completar la contraseña.";
      else if (val.length > LIMITS.passwordMax) msg = `Máximo ${LIMITS.passwordMax} caracteres.`;
    }
    setFieldErrors((prev) => ({ ...prev, [name]: msg }));
    return msg;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      mail: validarCampo("mail", email),
      password: validarCampo("password", password),
    };
    if (hasErrors(errs)) return;

    try {
      setLoading(true);
      const response = await api.post("/auth/login", { mail: email.trim(), password });
      if (!response.data?.token) {
        setError("El servidor no devolvió un token JWT válido. Reiniciá el backend actualizado.");
        return;
      }
      iniciarSesion(response.data.token, response.data.usuario);
      navigate("/Dashboard");
    } catch (err) {
      setFieldErrors((prev) => ({ ...prev, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err, "Credenciales inválidas o cuenta bloqueada."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen utn-gradient flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-blue-200 w-full max-w-md overflow-hidden">
        <div className="bg-[#0a2558] px-6 py-6 text-center text-white">
          <div className="w-16 h-16 bg-white rounded-2xl p-2 mx-auto mb-3 shadow-md flex items-center justify-center">
            <img src={logoUtn} alt="UTN FRT" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-xl font-bold m-0">Consejo Departamental de Sistemas</h1>
          <p className="text-xs text-sky-200 mt-1 mb-0">
            UTN · Facultad Regional Tucumán
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-900 text-xs font-medium rounded-xl p-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Correo electrónico *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                maxLength={LIMITS.mail}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.mail) validarCampo("mail", e.target.value);
                }}
                onBlur={(e) => validarCampo("mail", e.target.value)}
                placeholder="correo@frt.utn.edu.ar"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border outline-none text-sm ${
                  fieldErrors.mail
                    ? "border-red-500 bg-red-50/40 focus:border-red-600"
                    : "border-slate-300 focus:border-[#154696] focus:ring-2 focus:ring-blue-100"
                }`}
              />
            </div>
            <FieldError message={fieldErrors.mail} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contraseña *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type={verPass ? "text" : "password"}
                maxLength={LIMITS.passwordMax}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) validarCampo("password", e.target.value);
                }}
                onBlur={(e) => validarCampo("password", e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-9 pr-10 py-2.5 rounded-xl border outline-none text-sm ${
                  fieldErrors.password
                    ? "border-red-500 bg-red-50/40 focus:border-red-600"
                    : "border-slate-300 focus:border-[#154696] focus:ring-2 focus:ring-blue-100"
                }`}
              />
              <button
                type="button"
                onClick={() => setVerPass(!verPass)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {verPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <FieldError message={fieldErrors.password} />
          </div>

          <div className="flex items-center justify-between text-xs">
            <Link to="/" className="inline-flex items-center gap-1 text-slate-500 hover:text-[#154696]">
              <ArrowLeft className="w-3.5 h-3.5" /> Portal público
            </Link>
            <Link to="/OlvidarContrasenia" className="text-[#154696] font-semibold hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            {loading ? "Iniciando sesión..." : "Ingresar"}
          </button>

          <p className="text-center text-xs text-slate-500 m-0">
            ¿No tenés cuenta?{" "}
            <Link to="/Registro" className="text-[#154696] font-semibold hover:underline">
              Crear cuenta de consejero
            </Link>
          </p>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#154696]"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Ayuda para iniciar sesión
            </button>
          </div>
        </form>
      </div>
      {helpOpen && <HelpModal pathname="/Login" onClose={() => setHelpOpen(false)} />}
    </div>
  );
}
