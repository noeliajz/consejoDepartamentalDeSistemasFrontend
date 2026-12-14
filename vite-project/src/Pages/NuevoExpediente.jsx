import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  LIMITS,
  extractApiFieldErrors,
  hasErrors,
  validateDate,
  validateDniLegajo,
  validateExpNumero,
  validateText,
} from "../utils/validators";

export default function NuevoExpediente() {
  const navigate = useNavigate();
  const [comisiones, setComisiones] = useState([]);
  const [form, setForm] = useState({
    numeroExpediente: "S/N",
    tipoTramite: "",
    solicitante: "",
    dniLegajo: "",
    categoria: "estudiante",
    ID_Comision: "",
    responsable: "",
    descripcion: "",
    fechaCreacion: new Date().toISOString().slice(0, 10),
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/comisiones").then((r) => setComisiones(r.data || [])).catch(() => {});
  }, []);

  const validarCampo = (name, val) => {
    let msg = "";
    if (name === "numeroExpediente") msg = validateExpNumero(val);
    else if (name === "tipoTramite") msg = validateText(val, "Tipo de trámite", { max: LIMITS.tipoTramite });
    else if (name === "solicitante") msg = validateText(val, "Solicitante", { max: LIMITS.solicitante });
    else if (name === "dniLegajo") msg = validateDniLegajo(val);
    else if (name === "responsable") msg = validateText(val, "Responsable de la presentación", { required: true, min: 2, max: LIMITS.responsable });
    else if (name === "fechaCreacion") msg = validateDate(val, "Fecha de creación", { required: true });
    else if (name === "descripcion") msg = validateText(val, "Descripción del trámite", { required: true, min: 5, max: LIMITS.descripcionExpediente });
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
      numeroExpediente: validarCampo("numeroExpediente", form.numeroExpediente),
      tipoTramite: validarCampo("tipoTramite", form.tipoTramite),
      solicitante: validarCampo("solicitante", form.solicitante),
      dniLegajo: validarCampo("dniLegajo", form.dniLegajo),
      responsable: validarCampo("responsable", form.responsable),
      fechaCreacion: validarCampo("fechaCreacion", form.fechaCreacion),
      descripcion: validarCampo("descripcion", form.descripcion),
    };
    if (hasErrors(errs)) {
      setError("Corregí los campos marcados en rojo antes de guardar el expediente.");
      return;
    }

    try {
      setSaving(true);
      await api.post("/expedientes", {
        ...form,
        numeroExpediente: form.numeroExpediente.trim() || "S/N",
        tipoTramite: form.tipoTramite.trim(),
        solicitante: form.solicitante.trim(),
        dniLegajo: form.dniLegajo.trim(),
        responsable: form.responsable.trim(),
        descripcion: form.descripcion.trim(),
        ID_Comision: form.ID_Comision ? Number(form.ID_Comision) : null,
      });
      navigate("/Expediente");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutAdmin title="Registrar Nuevo Expediente" subtitle="Consejo Departamental de Sistemas · UTN FRT (RF-EXP-01/02)">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">N° Expediente (o S/N)</label>
                <CharCounter value={form.numeroExpediente} max={LIMITS.numeroExpediente} />
              </div>
              <input maxLength={LIMITS.numeroExpediente} value={form.numeroExpediente} onChange={(e) => handleField("numeroExpediente", e.target.value)} className={inputClass(fieldErrors.numeroExpediente)} />
              <FieldError message={fieldErrors.numeroExpediente} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Tipo de Trámite</label>
                <CharCounter value={form.tipoTramite} max={LIMITS.tipoTramite} />
              </div>
              <input maxLength={LIMITS.tipoTramite} value={form.tipoTramite} onChange={(e) => handleField("tipoTramite", e.target.value)} placeholder="Ej. Equivalencias / Designación" className={inputClass(fieldErrors.tipoTramite)} />
              <FieldError message={fieldErrors.tipoTramite} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Responsable de presentación *</label>
                <CharCounter value={form.responsable} max={LIMITS.responsable} />
              </div>
              <input maxLength={LIMITS.responsable} value={form.responsable} onChange={(e) => handleField("responsable", e.target.value)} placeholder="Apellido y nombre del responsable" className={inputClass(fieldErrors.responsable)} />
              <FieldError message={fieldErrors.responsable} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Solicitante</label>
                <CharCounter value={form.solicitante} max={LIMITS.solicitante} />
              </div>
              <input maxLength={LIMITS.solicitante} value={form.solicitante} onChange={(e) => handleField("solicitante", e.target.value)} className={inputClass(fieldErrors.solicitante)} />
              <FieldError message={fieldErrors.solicitante} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">DNI / Legajo</label>
              <input maxLength={LIMITS.dniLegajo} value={form.dniLegajo} onChange={(e) => handleField("dniLegajo", e.target.value)} placeholder="Ej. 40111222" className={inputClass(fieldErrors.dniLegajo)} />
              <FieldError message={fieldErrors.dniLegajo} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría *</label>
              <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="estudiante">Estudiante</option>
                <option value="docente">Docente</option>
                <option value="otros">Otros</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha de creación *</label>
              <input type="date" value={form.fechaCreacion} onChange={(e) => handleField("fechaCreacion", e.target.value)} className={inputClass(fieldErrors.fechaCreacion)} />
              <FieldError message={fieldErrors.fechaCreacion} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Comisión (opcional)</label>
            <select value={form.ID_Comision} onChange={(e) => setForm({ ...form, ID_Comision: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="">Sin asignar (Estado inicial: Ingresado)</option>
              {comisiones.map((c) => (
                <option key={c.ID_Comision} value={c.ID_Comision}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Descripción del trámite *</label>
              <CharCounter value={form.descripcion} max={LIMITS.descripcionExpediente} />
            </div>
            <textarea rows={3} maxLength={LIMITS.descripcionExpediente} value={form.descripcion} onChange={(e) => handleField("descripcion", e.target.value)} placeholder="Detalle del trámite (mínimo 5 caracteres)" className={inputClass(fieldErrors.descripcion)} />
            <FieldError message={fieldErrors.descripcion} />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">
              {saving ? "Guardando..." : "Guardar Expediente"}
            </button>
            <button type="button" onClick={() => navigate("/Expediente")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
