import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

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
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/actas-reunion").then((r) => setActas(r.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.descripcion.trim()) {
      setError("La descripción es obligatoria.");
      return;
    }
    try {
      await api.post("/disposiciones", {
        ...form,
        ID_Acta: form.ID_Acta ? Number(form.ID_Acta) : null,
        numero: form.numero ? Number(form.numero) : undefined,
        anio: Number(form.anio),
      });
      navigate("/Disposicion");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin title="Nueva Disposición" subtitle="Registro manual de disposición de Consejo o de Dirección">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Consejo">Consejo</option>
                <option value="Direccion">Dirección</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Número (opcional)</label>
              <input type="number" value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Año</label>
              <input type="number" value={form.anio} onChange={(e) => setForm({ ...form, anio: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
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
                <option value="Emitida">Emitida</option>
                <option value="Vigente">Vigente</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resumen</label>
            <input value={form.resumen} onChange={(e) => setForm({ ...form, resumen: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Texto dispositivo *</label>
            <textarea rows={4} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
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
