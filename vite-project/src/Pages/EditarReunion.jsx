import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function EditarReunion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/reuniones/${id}`)
      .then((res) => setForm(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/reuniones/${id}`, form);
      navigate(`/VerReunion/${id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Reunión"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  return (
    <LayoutAdmin title={`Editar Reunión #${id}`}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha</label>
              <input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Quórum requerido</label>
              <input type="number" value={form.quorumRequerido || 1} onChange={(e) => setForm({ ...form, quorumRequerido: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lugar</label>
            <input value={form.lugar || ""} onChange={(e) => setForm({ ...form, lugar: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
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
