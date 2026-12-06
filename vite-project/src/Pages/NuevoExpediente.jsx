import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function NuevoExpediente() {
  const navigate = useNavigate();
  const [comisiones, setComisiones] = useState([]);
  const [form, setForm] = useState({
    numeroExpediente: "S/N",
    tipoTramite: "",
    solicitante: "",
    dniLegajo: "",
    categoria: "estudiante",
    ID_Comision: "",
    responsable: "",
    descripcion: "",
    fechaCreacion: new Date().toISOString().slice(0, 10),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/comisiones").then((r) => setComisiones(r.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.descripcion.trim()) {
      setError("La descripción del expediente es obligatoria.");
      return;
    }
    try {
      setSaving(true);
      await api.post("/expedientes", {
        ...form,
        ID_Comision: form.ID_Comision ? Number(form.ID_Comision) : null,
      });
      navigate("/Expediente");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutAdmin title="Registrar Nuevo Expediente" subtitle="Consejo Departamental de Sistemas · UTN FRT">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">N° Expediente (o S/N)</label>
              <input value={form.numeroExpediente} onChange={(e) => setForm({ ...form, numeroExpediente: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de Trámite</label>
              <input value={form.tipoTramite} onChange={(e) => setForm({ ...form, tipoTramite: e.target.value })} placeholder="Ej. Equivalencias / Designación" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Solicitante</label>
              <input value={form.solicitante} onChange={(e) => setForm({ ...form, solicitante: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">DNI / Legajo</label>
              <input value={form.dniLegajo} onChange={(e) => setForm({ ...form, dniLegajo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
              <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="estudiante">Estudiante</option>
                <option value="docente">Docente</option>
                <option value="otros">Otros</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Comisión (opcional)</label>
              <select value={form.ID_Comision} onChange={(e) => setForm({ ...form, ID_Comision: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="">Sin asignar (Ingresado)</option>
                {comisiones.map((c) => (
                  <option key={c.ID_Comision} value={c.ID_Comision}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha</label>
              <input type="date" value={form.fechaCreacion} onChange={(e) => setForm({ ...form, fechaCreacion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción *</label>
            <textarea rows={3} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">
              {saving ? "Guardando..." : "Guardar Expediente"}
            </button>
            <button type="button" onClick={() => navigate("/Expediente")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
