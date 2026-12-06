import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function EditarActa() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/actas-reunion/${id}`).then((r) => setForm(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/actas-reunion/${id}`, form);
      navigate("/Acta");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Acta"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  return (
    <LayoutAdmin title={`Editar Acta N° ${form.numeroActa}`} subtitle={form.aprobada ? "Acta aprobada (inmutable)" : "Edición de borrador"}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">N° Acta</label>
            <input type="number" disabled={form.aprobada} value={form.numeroActa || ""} onChange={(e) => setForm({ ...form, numeroActa: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Desarrollo</label>
            <textarea rows={5} disabled={form.aprobada} value={form.descripcion || ""} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Informe de Dirección</label>
            <textarea rows={3} disabled={form.aprobada} value={form.informeDireccion || ""} onChange={(e) => setForm({ ...form, informeDireccion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Observaciones</label>
            <textarea rows={2} disabled={form.aprobada} value={form.observaciones || ""} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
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
