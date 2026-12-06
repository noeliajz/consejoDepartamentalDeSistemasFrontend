import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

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
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/reuniones").then((r) => {
      setReuniones(r.data || []);
      if (r.data?.length) setForm((p) => ({ ...p, ID_Reunion: String(r.data[0].ID_Reunion) }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/actas-reunion", {
        ...form,
        ID_Reunion: Number(form.ID_Reunion),
        numeroActa: form.numeroActa ? Number(form.numeroActa) : undefined,
      });
      navigate("/Acta");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin title="Nueva Acta de Sesión (Borrador)">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reunión *</label>
              <select value={form.ID_Reunion} onChange={(e) => setForm({ ...form, ID_Reunion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {reuniones.map((r) => (
                  <option key={r.ID_Reunion} value={r.ID_Reunion}>#{r.ID_Reunion} · {r.tipo} · {r.fecha}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">N° Acta (opcional, autogenerado)</label>
              <input type="number" value={form.numeroActa} onChange={(e) => setForm({ ...form, numeroActa: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Desarrollo de la Sesión</label>
            <textarea rows={4} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Informe de Dirección</label>
            <textarea rows={2} value={form.informeDireccion} onChange={(e) => setForm({ ...form, informeDireccion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Observaciones</label>
            <textarea rows={2} value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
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
