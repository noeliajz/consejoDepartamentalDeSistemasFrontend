import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  LIMITS,
  extractApiFieldErrors,
  hasErrors,
  validateDate,
  validateDateRange,
  validateEmail,
  validateName,
  validatePhone,
} from "../utils/validators";

export default function EditarConsejero() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/consejeros/${id}`)
      .then((res) => setForm({ ...res.data, estado: res.data.estadoBase || res.data.estado || "Activo" }))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const validarCampo = (name, val, nextForm = form) => {
    let msg = "";
    if (name === "nombre") msg = validateName(val, "Nombre", true, LIMITS.nombre);
    else if (name === "apellido") msg = validateName(val, "Apellido", true, LIMITS.apellido);
    else if (name === "mail") msg = validateEmail(val, true);
    else if (name === "celular") msg = validatePhone(val, false);
    else if (name === "fechaFinMandato") {
      msg =
        validateDate(val, "Fin de mandato", { required: false }) ||
        validateDateRange(nextForm?.fechaInicioMandato, val, "La fecha de fin no puede ser anterior al inicio del mandato.");
    }
    setFieldErrors((p) => ({ ...p, [name]: msg }));
    return msg;
  };

  const handleField = (name, val) => {
    const nf = { ...form, [name]: val };
    setForm(nf);
    validarCampo(name, val, nf);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      nombre: validarCampo("nombre", form.nombre),
      apellido: validarCampo("apellido", form.apellido),
      mail: validarCampo("mail", form.mail),
      celular: validarCampo("celular", form.celular),
      fechaFinMandato: validarCampo("fechaFinMandato", form.fechaFinMandato),
    };
    if (hasErrors(errs)) {
      setError("Corregí los errores indicados antes de guardar.");
      return;
    }

    try {
      await api.put(`/consejeros/${id}`, {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        mail: form.mail.trim(),
        celular: (form.celular || "").trim(),
        claustro: form.claustro,
        tipo: form.tipo,
        estado: form.estado,
        fechaFinMandato: form.fechaFinMandato || null,
      });
      navigate("/Consejero");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Consejero"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  return (
    <LayoutAdmin title={`Editar Consejero: ${form.nombreCompleto}`}>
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo electrónico *</label>
              <input type="email" maxLength={LIMITS.mail} value={form.mail || ""} onChange={(e) => handleField("mail", e.target.value)} className={inputClass(fieldErrors.mail)} />
              <FieldError message={fieldErrors.mail} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular (WhatsApp)</label>
              <input maxLength={LIMITS.celular} value={form.celular || ""} onChange={(e) => handleField("celular", e.target.value)} placeholder="3815123456" className={inputClass(fieldErrors.celular)} />
              <FieldError message={fieldErrors.celular} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Claustro</label>
              <select value={form.claustro || "Docente"} onChange={(e) => setForm({ ...form, claustro: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Docente">Docente</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Graduado">Graduado</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
              <select value={form.tipo || "titular"} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="titular">Titular</option>
                <option value="suplente">Suplente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estado || "Activo"} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Fin Mandato</label>
            <input type="date" value={form.fechaFinMandato || ""} onChange={(e) => handleField("fechaFinMandato", e.target.value)} className={inputClass(fieldErrors.fechaFinMandato)} />
            <FieldError message={fieldErrors.fechaFinMandato} />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Cambios</button>
            <button type="button" onClick={() => navigate("/Consejero")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
