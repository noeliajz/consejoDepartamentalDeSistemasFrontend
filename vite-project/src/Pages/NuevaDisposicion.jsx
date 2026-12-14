import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, extractApiFieldErrors, hasErrors, validateDate, validateInteger, validateText } from "../utils/validators";

export default function NuevaDisposicion() {
  const navigate = useNavigate();
  const [actas, setActas] = useState([]);
  const [form, setForm] = useState({
    tipo: "Consejo",
    ID_Acta: "",
    numero: "",
    anio: new Date().getFullYear(),
    fecha: new Date().toISOString().slice(0, 10),
    resumen: "",
    descripcion: "",
    estado: "Borrador",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/actas-reunion").then((r) => setActas(r.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      numero: validateInteger(form.numero, "Número", { min: 1, max: 999999 }),
      anio: validateInteger(form.anio, "Año", { required: true, min: 2000, max: 2100 }),
      fecha: validateDate(form.fecha, "Fecha", { required: true }),
      resumen: validateText(form.resumen, "Resumen", { max: LIMITS.disposicionResumen }),
      descripcion: validateText(form.descripcion, "Texto dispositivo", { required: true, min: 5, max: LIMITS.disposicionDescripcion }),
    };
    setFieldErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.post("/disposiciones", {
        ...form,
        ID_Acta: form.ID_Acta ? Number(form.ID_Acta) : null,
        numero: form.numero ? Number(form.numero) : undefined,
        anio: Number(form.anio),
        resumen: form.resumen.trim(),
        descripcion: form.descripcion.trim(),
      });
      navigate("/Disposicion");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin title="Nueva Disposición" subtitle="Registro manual de disposición de Consejo o de Dirección (numeración independiente por tipo y año — RF-DISP-08)">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo *</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Consejo">Consejo</option>
                <option value="Direccion">Dirección</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Número (opc.)</label>
              <input type="number" min={1} max={999999} value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} className={inputClass(fieldErrors.numero)} />
              <FieldError message={fieldErrors.numero} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Año *</label>
              <input type="number" min={2000} max={2100} value={form.anio} onChange={(e) => setForm({ ...form, anio: e.target.value })} className={inputClass(fieldErrors.anio)} />
              <FieldError message={fieldErrors.anio} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha *</label>
              <input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} className={inputClass(fieldErrors.fecha)} />
              <FieldError message={fieldErrors.fecha} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Acta asociada (opcional para Dirección)</label>
              <select value={form.ID_Acta} onChange={(e) => setForm({ ...form, ID_Acta: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="">Sin acta</option>
                {actas.map((a) => (
                  <option key={a.ID_Acta} value={a.ID_Acta}>Acta N° {a.numeroActa}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Borrador">Borrador</option>
                <option value="Publicada">Publicada</option>
                <option value="Emitida">Emitida</option>
                <option value="Vigente">Vigente</option>
              </select>
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Resumen</label>
              <CharCounter value={form.resumen} max={LIMITS.disposicionResumen} />
            </div>
            <input maxLength={LIMITS.disposicionResumen} value={form.resumen} onChange={(e) => setForm({ ...form, resumen: e.target.value })} className={inputClass(fieldErrors.resumen)} />
            <FieldError message={fieldErrors.resumen} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Texto dispositivo *</label>
              <CharCounter value={form.descripcion} max={LIMITS.disposicionDescripcion} />
            </div>
            <textarea rows={4} maxLength={LIMITS.disposicionDescripcion} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className={inputClass(fieldErrors.descripcion)} />
            <FieldError message={fieldErrors.descripcion} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Disposición</button>
            <button type="button" onClick={() => navigate("/Disposicion")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
