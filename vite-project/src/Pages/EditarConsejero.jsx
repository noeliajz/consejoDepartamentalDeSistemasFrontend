import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function EditarConsejero() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/consejeros/${id}`)
      .then((res) => setForm(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/consejeros/${id}`, form);
      navigate("/Consejero");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Consejero"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  return (
    <LayoutAdmin title={`Editar Consejero: ${form.nombreCompleto}`}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre</label>
              <input value={form.nombre || ""} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido</label>
              <input value={form.apellido || ""} onChange={(e) => setForm({ ...form, apellido: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Claustro</label>
              <select value={form.claustro || "Docente"} onChange={(e) => setForm({ ...form, claustro: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Docente">Docente</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Graduado">Graduado</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
              <select value={form.tipo || "titular"} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="titular">Titular</option>
                <option value="suplente">Suplente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estadoBase || form.estado || "Activo"} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular (WhatsApp)</label>
              <input value={form.celular || ""} onChange={(e) => setForm({ ...form, celular: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fin Mandato</label>
              <input type="date" value={form.fechaFinMandato || ""} onChange={(e) => setForm({ ...form, fechaFinMandato: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Cambios</button>
            <button type="button" onClick={() => navigate("/Consejero")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
