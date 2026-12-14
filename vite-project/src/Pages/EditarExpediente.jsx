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
  validateExpNumero,
  validateText,
} from "../utils/validators";

export default function EditarExpediente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comisiones, setComisiones] = useState([]);
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/expedientes/${id}`), api.get("/comisiones")])
      .then(([rE, rC]) => {
        setForm(rE.data);
        setComisiones(rC.data || []);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const validarCampo = (name, val) => {
    let msg = "";
    if (name === "numeroExpediente") msg = validateExpNumero(val);
    else if (name === "solicitante") msg = validateText(val, "Solicitante", { max: LIMITS.solicitante });
    else if (name === "responsable") msg = validateText(val, "Responsable", { max: LIMITS.responsable });
    else if (name === "descripcion") msg = validateText(val, "Descripción", { required: true, min: 5, max: LIMITS.descripcionExpediente });
    else if (name === "destinoSalida") msg = validateText(val, "Destino de salida", { max: LIMITS.destinoSalida });
    else if (name === "fechaSalida") msg = validateDate(val, "Fecha de salida", { required: false });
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
    const soloLecturaFondo = ["Con Despacho", "Aprobado", "Resuelto"].includes(form.estado);
    const errs = {
      ...(soloLecturaFondo
        ? {}
        : {
            numeroExpediente: validarCampo("numeroExpediente", form.numeroExpediente),
            solicitante: validarCampo("solicitante", form.solicitante),
            responsable: validarCampo("responsable", form.responsable),
            descripcion: validarCampo("descripcion", form.descripcion),
          }),
      destinoSalida: validarCampo("destinoSalida", form.destinoSalida),
      fechaSalida: validarCampo("fechaSalida", form.fechaSalida),
    };
    if (hasErrors(errs)) {
      setError("Corregí los errores marcados antes de guardar.");
      return;
    }

    try {
      const payload = soloLecturaFondo
        ? {
            estado: form.estado,
            ID_Comision: form.ID_Comision ? Number(form.ID_Comision) : null,
            fechaSalida: form.fechaSalida || null,
            destinoSalida: (form.destinoSalida || "").trim() || null,
          }
        : {
            numeroExpediente: (form.numeroExpediente || "S/N").trim(),
            estado: form.estado,
            ID_Comision: form.ID_Comision ? Number(form.ID_Comision) : null,
            solicitante: (form.solicitante || "").trim(),
            responsable: (form.responsable || "").trim(),
            descripcion: (form.descripcion || "").trim(),
            fechaSalida: form.fechaSalida || null,
            destinoSalida: (form.destinoSalida || "").trim() || null,
          };
      await api.put(`/expedientes/${id}`, payload);
      navigate("/Expediente");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Expediente"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  const soloLecturaFondo = ["Con Despacho", "Aprobado", "Resuelto"].includes(form.estado);

  return (
    <LayoutAdmin title={`Editar Expediente ${form.numeroExpediente || `#${id}`}`} subtitle={soloLecturaFondo ? "Modo solo lectura en datos de fondo (RF-EXP-05: Con Despacho / Aprobado)" : "Modificación de expediente"}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">N° Expediente</label>
              <input disabled={soloLecturaFondo} maxLength={LIMITS.numeroExpediente} value={form.numeroExpediente || ""} onChange={(e) => handleField("numeroExpediente", e.target.value)} className={inputClass(fieldErrors.numeroExpediente, "disabled:bg-slate-100")} />
              <FieldError message={fieldErrors.numeroExpediente} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estado || "Ingresado"} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Ingresado">Ingresado</option>
                <option value="En Comisión">En Comisión</option>
                <option value="Con Despacho">Con Despacho</option>
                <option value="Aprobado">Aprobado</option>
                <option value="Rechazado">Rechazado</option>
                <option value="Resuelto">Resuelto</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Comisión</label>
              <select value={form.ID_Comision || ""} onChange={(e) => setForm({ ...form, ID_Comision: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="">Sin asignar</option>
                {comisiones.map((c) => (
                  <option key={c.ID_Comision} value={c.ID_Comision}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Responsable</label>
              <input disabled={soloLecturaFondo} maxLength={LIMITS.responsable} value={form.responsable || ""} onChange={(e) => handleField("responsable", e.target.value)} className={inputClass(fieldErrors.responsable, "disabled:bg-slate-100")} />
              <FieldError message={fieldErrors.responsable} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Solicitante</label>
              <input disabled={soloLecturaFondo} maxLength={LIMITS.solicitante} value={form.solicitante || ""} onChange={(e) => handleField("solicitante", e.target.value)} className={inputClass(fieldErrors.solicitante, "disabled:bg-slate-100")} />
              <FieldError message={fieldErrors.solicitante} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha de salida</label>
              <input type="date" value={form.fechaSalida || ""} onChange={(e) => handleField("fechaSalida", e.target.value)} className={inputClass(fieldErrors.fechaSalida)} />
              <FieldError message={fieldErrors.fechaSalida} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Destino de salida</label>
              <input maxLength={LIMITS.destinoSalida} value={form.destinoSalida || ""} onChange={(e) => handleField("destinoSalida", e.target.value)} placeholder="Ej. Mesa de Entradas / Archivo" className={inputClass(fieldErrors.destinoSalida)} />
              <FieldError message={fieldErrors.destinoSalida} />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Descripción *</label>
              <CharCounter value={form.descripcion} max={LIMITS.descripcionExpediente} />
            </div>
            <textarea disabled={soloLecturaFondo} rows={3} maxLength={LIMITS.descripcionExpediente} value={form.descripcion || ""} onChange={(e) => handleField("descripcion", e.target.value)} className={inputClass(fieldErrors.descripcion, "disabled:bg-slate-100")} />
            <FieldError message={fieldErrors.descripcion} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Cambios</button>
            <button type="button" onClick={() => navigate("/Expediente")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
