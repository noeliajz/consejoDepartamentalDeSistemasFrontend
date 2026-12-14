import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  LIMITS,
  extractApiFieldErrors,
  hasErrors,
  validateEmail,
  validateInteger,
  validateName,
  validatePasswordPolicy,
  validatePhone,
} from "../utils/validators";

export default function NuevoUsuario() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    mail: "",
    password: "",
    celular: "",
    claustro: "Docente",
    tipo: "titular",
    rol: "consejero",
    estado: "Activo",
    mandato_anios: 2,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const validarCampo = (name, val) => {
    let msg = "";
    if (name === "nombre") msg = validateName(val, "Nombre", true, LIMITS.nombre);
    else if (name === "apellido") msg = validateName(val, "Apellido", true, LIMITS.apellido);
    else if (name === "mail") msg = validateEmail(val, true);
    else if (name === "password") msg = validatePasswordPolicy(val, true);
    else if (name === "celular") msg = validatePhone(val, false);
    else if (name === "mandato_anios") msg = validateInteger(val, "Años de mandato", { required: true, min: 1, max: 10 });
    setFieldErrors((p) => ({ ...p, [name]: msg }));
    return msg;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    validarCampo(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      nombre: validarCampo("nombre", form.nombre),
      apellido: validarCampo("apellido", form.apellido),
      mail: validarCampo("mail", form.mail),
      password: validarCampo("password", form.password),
      celular: validarCampo("celular", form.celular),
      mandato_anios: validarCampo("mandato_anios", form.mandato_anios),
    };
    if (hasErrors(errs)) {
      setError("Corregí los errores indicados antes de guardar.");
      return;
    }
    try {
      setSaving(true);
      await api.post("/usuarios", {
        ...form,
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        mail: form.mail.trim(),
        celular: form.celular.trim(),
        mandato_anios: Number(form.mandato_anios),
      });
      navigate("/Usuario");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutAdmin title="Crear Nuevo Usuario" subtitle="Alta administrativa con asignación de rol institucional y validación de seguridad">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Nombre *</label>
                <CharCounter value={form.nombre} max={LIMITS.nombre} />
              </div>
              <input name="nombre" maxLength={LIMITS.nombre} value={form.nombre} onChange={handleChange} className={inputClass(fieldErrors.nombre)} />
              <FieldError message={fieldErrors.nombre} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Apellido *</label>
                <CharCounter value={form.apellido} max={LIMITS.apellido} />
              </div>
              <input name="apellido" maxLength={LIMITS.apellido} value={form.apellido} onChange={handleChange} className={inputClass(fieldErrors.apellido)} />
              <FieldError message={fieldErrors.apellido} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo *</label>
              <input type="email" name="mail" maxLength={LIMITS.mail} value={form.mail} onChange={handleChange} placeholder="usuario@frt.utn.edu.ar" className={inputClass(fieldErrors.mail)} />
              <FieldError message={fieldErrors.mail} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contraseña inicial *</label>
              <input type="password" name="password" maxLength={LIMITS.passwordMax} value={form.password} onChange={handleChange} placeholder="Mín. 8 car., Mayús, núm y símbolo" className={inputClass(fieldErrors.password)} />
              <FieldError message={fieldErrors.password} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular</label>
              <input name="celular" maxLength={LIMITS.celular} value={form.celular} onChange={handleChange} placeholder="3815123456" className={inputClass(fieldErrors.celular)} />
              <FieldError message={fieldErrors.celular} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Claustro</label>
              <select name="claustro" value={form.claustro} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Docente">Docente</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Graduado">Graduado</option>
                <option value="NoDocente">No Docente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rol</label>
              <select name="rol" value={form.rol} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="administrador">Administrador</option>
                <option value="director">Director</option>
                <option value="secretaria">Secretaría</option>
                <option value="consejero">Consejero</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Carácter</label>
              <select name="tipo" value={form.tipo} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="titular">Titular</option>
                <option value="suplente">Suplente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Años de mandato (1-10)</label>
              <input type="number" name="mandato_anios" min={1} max={10} value={form.mandato_anios} onChange={handleChange} className={inputClass(fieldErrors.mandato_anios)} />
              <FieldError message={fieldErrors.mandato_anios} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-sm font-semibold">
              {saving ? "Guardando..." : "Guardar Usuario"}
            </button>
            <button type="button" onClick={() => navigate("/Usuario")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-600">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
