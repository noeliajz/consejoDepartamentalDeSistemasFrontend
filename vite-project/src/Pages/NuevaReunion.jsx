import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function NuevaReunion() {
  const navigate = useNavigate();
  const [comisiones, setComisiones] = useState([]);
  const [temas, setTemas] = useState([]);
  const [temasSel, setTemasSel] = useState([]);
  const [form, setForm] = useState({
    tipo: "Consejo",
    subtipo: "Ordinaria",
    ID_Comision: "",
    fecha: "",
    lugar: "Sala de Consejo — Departamento de Sistemas UTN FRT",
    observaciones: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/comisiones"), api.get("/temas", { params: { despacho: "Despacho" } })])
      .then(([rC, rT]) => {
        setComisiones(rC.data || []);
        setTemas(rT.data || []);
      })
      .catch(() => {});
  }, []);

  const toggleTema = (id) => {
    setTemasSel((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.fecha || !form.lugar.trim()) {
      setError("Fecha y lugar son obligatorios.");
      return;
    }
    try {
      const res = await api.post("/reuniones", {
        ...form,
        ID_Comision: form.tipo === "Comision" && form.ID_Comision ? Number(form.ID_Comision) : null,
        temas: temasSel,
      });
      if (res.data?.aviso_limite) {
        alert(res.data.aviso_limite);
      }
      navigate(`/VerReunion/${res.data.reunion.ID_Reunion}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin title="Nueva Reunión del Consejo" subtitle="Programación de sesión y selección de temas con despacho">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ámbito</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Consejo">Consejo Departamental</option>
                <option value="Comision">Comisión</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subtipo</label>
              <select value={form.subtipo} onChange={(e) => setForm({ ...form, subtipo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Ordinaria">Ordinaria</option>
                <option value="Extraordinaria">Extraordinaria</option>
              </select>
            </div>
          </div>
          {form.tipo === "Comision" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Comisión</label>
              <select value={form.ID_Comision} onChange={(e) => setForm({ ...form, ID_Comision: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="">Seleccionar comisión...</option>
                {comisiones.map((c) => (
                  <option key={c.ID_Comision} value={c.ID_Comision}>{c.nombre}</option>
                ))}
              </select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha *</label>
              <input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lugar *</label>
              <input value={form.lugar} onChange={(e) => setForm({ ...form, lugar: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Temas Con Despacho para incluir en ODD ({temas.length} disponibles)</label>
            <div className="max-h-40 overflow-y-auto border border-blue-100 rounded-xl p-3 space-y-1.5 bg-blue-50/40">
              {temas.length === 0 ? (
                <p className="text-xs text-slate-500 m-0">No hay temas con despacho disponibles (podés armar el ODD después).</p>
              ) : (
                temas.map((t) => (
                  <label key={t.ID_Tema} className="flex items-center gap-2 text-xs text-[#0a2558] cursor-pointer">
                    <input type="checkbox" checked={temasSel.includes(t.ID_Tema)} onChange={() => toggleTema(t.ID_Tema)} />
                    <span>{t.descripcion}</span>
                  </label>
                ))
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Crear Reunión</button>
            <button type="button" onClick={() => navigate("/Reunion")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
