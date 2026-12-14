import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, extractApiFieldErrors, hasErrors, validateInteger, validateText } from "../utils/validators";

export default function EditarActa() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/actas-reunion/${id}`).then((r) => setForm(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      numeroActa: validateInteger(form.numeroActa, "Número de acta", { required: true, min: 1, max: 99999999 }),
      descripcion: validateText(form.descripcion, "Desarrollo", { required: true, min: 5, max: LIMITS.actaDescripcion }),
      informeDireccion: validateText(form.informeDireccion, "Informe de Dirección", { max: LIMITS.actaInforme }),
      observaciones: validateText(form.observaciones, "Observaciones", { max: LIMITS.actaObservaciones }),
    };
    setFieldErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.put(`/actas-reunion/${id}`, {
        numeroActa: Number(form.numeroActa),
        descripcion: (form.descripcion || "").trim(),
        informeDireccion: (form.informeDireccion || "").trim(),
        observaciones: (form.observaciones || "").trim(),
      });
      navigate("/Acta");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Acta"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  return (
    <LayoutAdmin title={`Editar Acta N° ${form.numeroActa}`} subtitle={form.aprobada ? "Acta aprobada (inmutable — RF-AC-02)" : "Edición de borrador"}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">N° Acta *</label>
            <input type="number" min={1} max={99999999} disabled={form.aprobada} value={form.numeroActa || ""} onChange={(e) => setForm({ ...form, numeroActa: e.target.value })} className={inputClass(fieldErrors.numeroActa, "disabled:bg-slate-100")} />
            <FieldError message={fieldErrors.numeroActa} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Desarrollo *</label>
              <CharCounter value={form.descripcion} max={LIMITS.actaDescripcion} />
            </div>
            <textarea rows={5} maxLength={LIMITS.actaDescripcion} disabled={form.aprobada} value={form.descripcion || ""} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className={inputClass(fieldErrors.descripcion, "disabled:bg-slate-100")} />
            <FieldError message={fieldErrors.descripcion} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Informe de Dirección</label>
              <CharCounter value={form.informeDireccion} max={LIMITS.actaInforme} />
            </div>
            <textarea rows={3} maxLength={LIMITS.actaInforme} disabled={form.aprobada} value={form.informeDireccion || ""} onChange={(e) => setForm({ ...form, informeDireccion: e.target.value })} className={inputClass(fieldErrors.informeDireccion, "disabled:bg-slate-100")} />
            <FieldError message={fieldErrors.informeDireccion} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Observaciones</label>
              <CharCounter value={form.observaciones} max={LIMITS.actaObservaciones} />
            </div>
            <textarea rows={2} maxLength={LIMITS.actaObservaciones} disabled={form.aprobada} value={form.observaciones || ""} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} className={inputClass(fieldErrors.observaciones, "disabled:bg-slate-100")} />
            <FieldError message={fieldErrors.observaciones} />
          </div>
          <div className="flex gap-2">
            {!form.aprobada && <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Cambios</button>}
            <button type="button" onClick={() => navigate("/Acta")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Volver</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
