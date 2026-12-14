import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  LIMITS,
  extractApiFieldErrors,
  hasErrors,
  validateEmail,
  validateName,
  validatePasswordPolicy,
  validatePhone,
} from "../utils/validators";

export default function EditarUsuario() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/usuarios/${id}`)
      .then((res) => setForm({ ...res.data, password: "" }))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const validarCampo = (name, val) => {
    let msg = "";
    if (name === "nombre") msg = validateName(val, "Nombre", true, LIMITS.nombre);
    else if (name === "apellido") msg = validateName(val, "Apellido", true, LIMITS.apellido);
    else if (name === "mail") msg = validateEmail(val, true);
    else if (name === "celular") msg = validatePhone(val, false);
    else if (name === "password" && val) msg = validatePasswordPolicy(val, false);
    setFieldErrors((p) => ({ ...p, [name]: msg }));
    return msg;
  };

  const handleField = (name, val) => {
    setForm((prev) => ({ ...prev, [name]: val }));
    validarCampo(name, val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      nombre: validarCampo("nombre", form.nombre),
      apellido: validarCampo("apellido", form.apellido),
      mail: validarCampo("mail", form.mail),
      celular: validarCampo("celular", form.celular),
      password: form.password ? validarCampo("password", form.password) : "",
    };
    if (hasErrors(errs)) {
      setError("Corregí los errores indicados antes de guardar.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        mail: form.mail.trim(),
        rol: form.rol,
        estado: form.estado,
        celular: (form.celular || "").trim(),
        claustro: form.claustro,
        tipo: form.tipo,
      };
      if (form.password) payload.password = form.password;
      await api.put(`/usuarios/${id}`, payload);
      navigate("/Usuario");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <LayoutAdmin title="Editar Usuario">
        <p className="text-sm text-slate-500">{error || "Cargando..."}</p>
      </LayoutAdmin>
    );
  }

  return (
    <LayoutAdmin title={`Editar Usuario #${id}`} subtitle="Cada modificación queda registrada en el historial de auditoría">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Nombre *</label>
                <CharCounter value={form.nombre} max={LIMITS.nombre} />
              </div>
              <input maxLength={LIMITS.nombre} value={form.nombre || ""} onChange={(e) => handleField("nombre", e.target.value)} className={inputClass(fieldErrors.nombre)} />
              <FieldError message={fieldErrors.nombre} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Apellido *</label>
                <CharCounter value={form.apellido} max={LIMITS.apellido} />
              </div>
              <input maxLength={LIMITS.apellido} value={form.apellido || ""} onChange={(e) => handleField("apellido", e.target.value)} className={inputClass(fieldErrors.apellido)} />
              <FieldError message={fieldErrors.apellido} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo *</label>
              <input type="email" maxLength={LIMITS.mail} value={form.mail || ""} onChange={(e) => handleField("mail", e.target.value)} className={inputClass(fieldErrors.mail)} />
              <FieldError message={fieldErrors.mail} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nueva contraseña (opcional)</label>
              <input type="password" maxLength={LIMITS.passwordMax} value={form.password || ""} onChange={(e) => handleField("password", e.target.value)} placeholder="Dejar vacío para mantener" className={inputClass(fieldErrors.password)} />
              <FieldError message={fieldErrors.password} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rol</label>
              <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="administrador">Administrador</option>
                <option value="director">Director</option>
                <option value="secretaria">Secretaría</option>
                <option value="consejero">Consejero</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
                <option value="Con licencia">Con licencia</option>
                <option value="Bloqueado">Bloqueado</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular</label>
              <input maxLength={LIMITS.celular} value={form.celular || ""} onChange={(e) => handleField("celular", e.target.value)} className={inputClass(fieldErrors.celular)} />
              <FieldError message={fieldErrors.celular} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-sm font-semibold">
              {saving ? "Guardando..." : "Guardar cambios"}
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
