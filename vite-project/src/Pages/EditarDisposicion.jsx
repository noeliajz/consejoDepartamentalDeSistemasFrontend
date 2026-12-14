import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, extractApiFieldErrors, hasErrors, validateInteger, validateText } from "../utils/validators";

export default function EditarDisposicion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/disposiciones/${id}`).then((r) => setForm(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const errs = {
      numero: validateInteger(form.numero, "Número", { required: true, min: 1, max: 999999 }),
      resumen: validateText(form.resumen, "Resumen", { max: LIMITS.disposicionResumen }),
      descripcion: validateText(form.descripcion, "Descripción", { required: true, min: 5, max: LIMITS.disposicionDescripcion }),
    };
    setFieldErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.put(`/disposiciones/${id}`, {
        tipo: form.tipo,
        numero: Number(form.numero),
        anio: Number(form.anio),
        estado: form.estado,
        resumen: (form.resumen || "").trim(),
        descripcion: (form.descripcion || "").trim(),
      });
      navigate("/Disposicion");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Disposición"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  const soloLectura = String(form.estado || "Borrador").toLowerCase() !== "borrador" || Boolean(form.drive_file_id);

  return (
    <LayoutAdmin
      title={`Editar Disposición ${form.numero}/${form.anio}`}
      subtitle={soloLectura ? "Disposición publicada o subida a Google Drive: solo lectura (RF-DISP-03)" : "Edición de disposición en borrador"}
    >
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
              <select disabled={soloLectura} value={form.tipo || "Consejo"} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white disabled:bg-slate-100">
                <option value="Consejo">Consejo</option>
                <option value="Direccion">Dirección</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Número *</label>
              <input type="number" min={1} max={999999} disabled={soloLectura} value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} className={inputClass(fieldErrors.numero, "disabled:bg-slate-100")} />
              <FieldError message={fieldErrors.numero} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select disabled={soloLectura} value={form.estado || "Borrador"} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white disabled:bg-slate-100">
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
            <input disabled={soloLectura} maxLength={LIMITS.disposicionResumen} value={form.resumen || ""} onChange={(e) => setForm({ ...form, resumen: e.target.value })} className={inputClass(fieldErrors.resumen, "disabled:bg-slate-100")} />
            <FieldError message={fieldErrors.resumen} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Descripción *</label>
              <CharCounter value={form.descripcion} max={LIMITS.disposicionDescripcion} />
            </div>
            <textarea disabled={soloLectura} rows={4} maxLength={LIMITS.disposicionDescripcion} value={form.descripcion || ""} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className={inputClass(fieldErrors.descripcion, "disabled:bg-slate-100")} />
            <FieldError message={fieldErrors.descripcion} />
          </div>
          <div className="flex gap-2">
            {!soloLectura && <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Cambios</button>}
            <button type="button" onClick={() => navigate("/Disposicion")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Volver</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
