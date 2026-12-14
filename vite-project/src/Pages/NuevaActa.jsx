import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, extractApiFieldErrors, hasErrors, validateInteger, validateText } from "../utils/validators";

export default function NuevaActa() {
  const navigate = useNavigate();
  const [reuniones, setReuniones] = useState([]);
  const [form, setForm] = useState({
    ID_Reunion: "",
    numeroActa: "",
    descripcion: "",
    informeDireccion: "",
    observaciones: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/reuniones").then((r) => {
      setReuniones(r.data || []);
      if (r.data?.length) setForm((p) => ({ ...p, ID_Reunion: String(r.data[0].ID_Reunion) }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      ID_Reunion: !form.ID_Reunion ? "Debe seleccionar una reunión." : "",
      numeroActa: validateInteger(form.numeroActa, "Número de acta", { min: 1, max: 99999999 }),
      descripcion: validateText(form.descripcion, "Desarrollo de la sesión", { required: true, min: 5, max: LIMITS.actaDescripcion }),
      informeDireccion: validateText(form.informeDireccion, "Informe de Dirección", { max: LIMITS.actaInforme }),
      observaciones: validateText(form.observaciones, "Observaciones", { max: LIMITS.actaObservaciones }),
    };
    setFieldErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.post("/actas-reunion", {
        ...form,
        ID_Reunion: Number(form.ID_Reunion),
        numeroActa: form.numeroActa ? Number(form.numeroActa) : undefined,
        descripcion: form.descripcion.trim(),
        informeDireccion: form.informeDireccion.trim(),
        observaciones: form.observaciones.trim(),
      });
      navigate("/Acta");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin title="Nueva Acta de Sesión (Borrador)">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reunión *</label>
              <select value={form.ID_Reunion} onChange={(e) => setForm({ ...form, ID_Reunion: e.target.value })} className={inputClass(fieldErrors.ID_Reunion, "bg-white")}>
                <option value="">Seleccionar reunión...</option>
                {reuniones.map((r) => (
                  <option key={r.ID_Reunion} value={r.ID_Reunion}>#{r.ID_Reunion} · {r.tipo} · {r.fecha}</option>
                ))}
              </select>
              <FieldError message={fieldErrors.ID_Reunion} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">N° Acta (opcional, autogenerado)</label>
              <input type="number" min={1} max={99999999} value={form.numeroActa} onChange={(e) => setForm({ ...form, numeroActa: e.target.value })} className={inputClass(fieldErrors.numeroActa)} />
              <FieldError message={fieldErrors.numeroActa} />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Desarrollo de la Sesión *</label>
              <CharCounter value={form.descripcion} max={LIMITS.actaDescripcion} />
            </div>
            <textarea rows={4} maxLength={LIMITS.actaDescripcion} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className={inputClass(fieldErrors.descripcion)} />
            <FieldError message={fieldErrors.descripcion} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Informe de Dirección</label>
              <CharCounter value={form.informeDireccion} max={LIMITS.actaInforme} />
            </div>
            <textarea rows={2} maxLength={LIMITS.actaInforme} value={form.informeDireccion} onChange={(e) => setForm({ ...form, informeDireccion: e.target.value })} className={inputClass(fieldErrors.informeDireccion)} />
            <FieldError message={fieldErrors.informeDireccion} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Observaciones</label>
              <CharCounter value={form.observaciones} max={LIMITS.actaObservaciones} />
            </div>
            <textarea rows={2} maxLength={LIMITS.actaObservaciones} value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} className={inputClass(fieldErrors.observaciones)} />
            <FieldError message={fieldErrors.observaciones} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Borrador</button>
            <button type="button" onClick={() => navigate("/Acta")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
