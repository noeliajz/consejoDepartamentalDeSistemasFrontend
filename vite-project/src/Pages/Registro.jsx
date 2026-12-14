import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HelpCircle } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import logoUtn from "../assets/logo.png";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import HelpModal from "../Components/HelpModal";
import {
  LIMITS,
  extractApiFieldErrors,
  hasErrors,
  validateEmail,
  validateName,
  validatePasswordPolicy,
  validatePhone,
} from "../utils/validators";

export default function Registro() {
  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    mail: "",
    celular: "",
    claustro: "Docente",
    tipo: "titular",
    password: "",
    confirmPassword: "",
    consentimientoDatos: false,
  });
  const [helpOpen, setHelpOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validarCampo = (name, value, nextForm = form) => {
    let msg = "";
    if (name === "nombre") msg = validateName(value, "Nombre", true, LIMITS.nombre);
    else if (name === "apellido") msg = validateName(value, "Apellido", true, LIMITS.apellido);
    else if (name === "mail") msg = validateEmail(value, true);
    else if (name === "celular") msg = validatePhone(value, false);
    else if (name === "password") msg = validatePasswordPolicy(value, true);
    else if (name === "confirmPassword") {
      if (!value) msg = "Debe confirmar su contraseña.";
      else if (value !== nextForm.password) msg = "Las contraseñas no coinciden.";
    } else if (name === "consentimientoDatos") {
      if (!value) msg = "Debe aceptar el consentimiento informado (Ley 27.457).";
    }
    setFieldErrors((prev) => ({ ...prev, [name]: msg }));
    return msg;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    validarCampo(name, value, nextForm);
    if (name === "password" && nextForm.confirmPassword) {
      validarCampo("confirmPassword", nextForm.confirmPassword, nextForm);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      nombre: validarCampo("nombre", form.nombre),
      apellido: validarCampo("apellido", form.apellido),
      mail: validarCampo("mail", form.mail),
      celular: validarCampo("celular", form.celular),
      password: validarCampo("password", form.password),
      confirmPassword: validarCampo("confirmPassword", form.confirmPassword),
      consentimientoDatos: validarCampo("consentimientoDatos", form.consentimientoDatos),
    };
    if (hasErrors(errs)) {
      setError("Revisá los campos marcados en rojo antes de continuar.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/register", {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        mail: form.mail.trim(),
        celular: form.celular.trim(),
        claustro: form.claustro,
        tipo: form.tipo,
        password: form.password,
        consentimientoDatos: form.consentimientoDatos,
      });
      iniciarSesion(res.data.token, res.data.usuario);
      navigate("/Dashboard");
    } catch (err) {
      setFieldErrors((prev) => ({ ...prev, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err, "Error al registrarse."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen utn-gradient flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-blue-200 w-full max-w-lg overflow-hidden">
        <div className="bg-[#0a2558] px-6 py-5 flex items-center gap-3 text-white">
          <div className="w-11 h-11 bg-white rounded-xl p-1.5 flex items-center justify-center shrink-0">
            <img src={logoUtn} alt="UTN FRT" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-lg font-bold m-0">Registro de Consejero</h1>
            <p className="text-xs text-sky-200 m-0">Consejo Departamental de Sistemas · UTN FRT</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-3.5">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-900 text-xs font-medium rounded-xl p-3">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-700">Nombre *</label>
                <CharCounter value={form.nombre} max={LIMITS.nombre} />
              </div>
              <input
                name="nombre"
                maxLength={LIMITS.nombre}
                value={form.nombre}
                onChange={handleChange}
                className={inputClass(fieldErrors.nombre)}
              />
              <FieldError message={fieldErrors.nombre} />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-700">Apellido *</label>
                <CharCounter value={form.apellido} max={LIMITS.apellido} />
              </div>
              <input
                name="apellido"
                maxLength={LIMITS.apellido}
                value={form.apellido}
                onChange={handleChange}
                className={inputClass(fieldErrors.apellido)}
              />
              <FieldError message={fieldErrors.apellido} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo electrónico *</label>
              <input
                type="email"
                name="mail"
                maxLength={LIMITS.mail}
                value={form.mail}
                onChange={handleChange}
                placeholder="usuario@frt.utn.edu.ar"
                className={inputClass(fieldErrors.mail)}
              />
              <FieldError message={fieldErrors.mail} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular (WhatsApp)</label>
              <input
                name="celular"
                maxLength={LIMITS.celular}
                value={form.celular}
                onChange={handleChange}
                placeholder="3815123456"
                className={inputClass(fieldErrors.celular)}
              />
              <FieldError message={fieldErrors.celular} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Claustro *</label>
              <select
                name="claustro"
                value={form.claustro}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm bg-white"
              >
                <option value="Docente">Docente</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Graduado">Graduado</option>
                <option value="NoDocente">No Docente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Carácter *</label>
              <select
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm bg-white"
              >
                <option value="titular">Titular</option>
                <option value="suplente">Suplente</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contraseña *</label>
              <input
                type="password"
                name="password"
                maxLength={LIMITS.passwordMax}
                value={form.password}
                onChange={handleChange}
                placeholder="Mín. 8 car., Mayús, núm, símbolo"
                className={inputClass(fieldErrors.password)}
              />
              <FieldError message={fieldErrors.password} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirmar contraseña *</label>
              <input
                type="password"
                name="confirmPassword"
                maxLength={LIMITS.passwordMax}
                value={form.confirmPassword}
                onChange={handleChange}
                className={inputClass(fieldErrors.confirmPassword)}
              />
              <FieldError message={fieldErrors.confirmPassword} />
            </div>
          </div>
          <p className="text-[11px] text-slate-500 m-0">
            Política de seguridad (RNF-SEG-01): mínimo 8 caracteres, incluyendo mayúscula, minúscula, número y símbolo (ej. UtnFrt2026!).
          </p>

          <div className={`p-3 rounded-xl border ${fieldErrors.consentimientoDatos ? "border-red-400 bg-red-50/40" : "border-blue-100 bg-blue-50/40"}`}>
            <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consentimientoDatos}
                onChange={(e) => {
                  const checked = e.target.checked;
                  const nextForm = { ...form, consentimientoDatos: checked };
                  setForm(nextForm);
                  validarCampo("consentimientoDatos", checked, nextForm);
                }}
                className="mt-0.5"
              />
              <span>
                Acepto el tratamiento institucional de mis datos personales conforme a la{" "}
                <strong>Ley 27.457 de Protección de Datos Personales</strong> (RNF-LEGAL-01) y tomo conocimiento de mis derechos de portabilidad y anonimización. *
              </span>
            </label>
            <FieldError message={fieldErrors.consentimientoDatos} />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {loading ? "Creando cuenta..." : "Registrarme"}
          </button>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>
              ¿Ya tenés usuario?{" "}
              <Link to="/Login" className="text-[#154696] font-semibold hover:underline">
                Iniciar sesión
              </Link>
            </span>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-[#154696]"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Ayuda
            </button>
          </div>
        </form>
      </div>
      {helpOpen && <HelpModal pathname="/Registro" onClose={() => setHelpOpen(false)} />}
    </div>
  );
}
