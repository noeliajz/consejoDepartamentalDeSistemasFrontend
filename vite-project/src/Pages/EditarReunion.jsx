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
  validateInteger,
  validateText,
} from "../utils/validators";

export default function EditarReunion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/reuniones/${id}`)
      .then((res) => setForm(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      fecha: validateDate(form.fecha, "Fecha", { required: true }),
      lugar: validateText(form.lugar, "Lugar", { required: true, min: 3, max: LIMITS.reunionLugar }),
      quorumRequerido: validateInteger(form.quorumRequerido, "Quórum requerido", { required: true, min: 1, max: 200 }),
      observaciones: validateText(form.observaciones, "Observaciones", { max: LIMITS.reunionObservaciones }),
    };
    setFieldErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.put(`/reuniones/${id}`, {
        tipo: form.tipo,
        subtipo: form.subtipo,
        fecha: form.fecha,
        horaProgramada: form.horaProgramada || null,
        lugar: form.lugar.trim(),
        quorumRequerido: Number(form.quorumRequerido),
        observaciones: (form.observaciones || "").trim(),
      });
      navigate(`/VerReunion/${id}`);
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Reunión"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  return (
    <LayoutAdmin title={`Editar Reunión #${id}`}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Consejo">Consejo</option>
                <option value="Comision">Comisión</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subtipo</label>
              <select value={form.subtipo || "Ordinaria"} onChange={(e) => setForm({ ...form, subtipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Ordinaria">Ordinaria</option>
                <option value="Extraordinaria">Extraordinaria</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha *</label>
              <input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} className={inputClass(fieldErrors.fecha)} />
              <FieldError message={fieldErrors.fecha} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hora programada</label>
              <input type="time" value={form.horaProgramada || ""} onChange={(e) => setForm({ ...form, horaProgramada: e.target.value })} className={inputClass(fieldErrors.horaProgramada)} />
              <FieldError message={fieldErrors.horaProgramada} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Quórum requerido (1-200) *</label>
              <input type="number" min={1} max={200} value={form.quorumRequerido || 1} onChange={(e) => setForm({ ...form, quorumRequerido: e.target.value })} className={inputClass(fieldErrors.quorumRequerido)} />
              <FieldError message={fieldErrors.quorumRequerido} />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Lugar *</label>
              <CharCounter value={form.lugar} max={LIMITS.reunionLugar} />
            </div>
            <input maxLength={LIMITS.reunionLugar} value={form.lugar || ""} onChange={(e) => setForm({ ...form, lugar: e.target.value })} className={inputClass(fieldErrors.lugar)} />
            <FieldError message={fieldErrors.lugar} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar</button>
            <button type="button" onClick={() => navigate(`/VerReunion/${id}`)} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
