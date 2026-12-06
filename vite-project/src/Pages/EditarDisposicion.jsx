import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function EditarDisposicion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/disposiciones/${id}`).then((r) => setForm(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/disposiciones/${id}`, form);
      navigate("/Disposicion");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Disposición"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  return (
    <LayoutAdmin title={`Editar Disposición ${form.numero}/${form.anio}`}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
              <select value={form.tipo || "Consejo"} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Consejo">Consejo</option>
                <option value="Direccion">Dirección</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Número</label>
              <input type="number" value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estado || "Borrador"} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Borrador">Borrador</option>
                <option value="Emitida">Emitida</option>
                <option value="Vigente">Vigente</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resumen</label>
            <input value={form.resumen || ""} onChange={(e) => setForm({ ...form, resumen: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción</label>
            <textarea rows={4} value={form.descripcion || ""} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Cambios</button>
            <button type="button" onClick={() => navigate("/Disposicion")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
