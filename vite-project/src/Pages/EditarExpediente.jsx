import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function EditarExpediente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comisiones, setComisiones] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/expedientes/${id}`), api.get("/comisiones")])
      .then(([rE, rC]) => {
        setForm(rE.data);
        setComisiones(rC.data || []);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.put(`/expedientes/${id}`, {
        ...form,
        ID_Comision: form.ID_Comision ? Number(form.ID_Comision) : null,
      });
      navigate("/Expediente");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (!form) return <LayoutAdmin title="Editar Expediente"><p className="text-sm">{error || "Cargando..."}</p></LayoutAdmin>;

  const soloLecturaFondo = ["Con Despacho", "Aprobado", "Resuelto"].includes(form.estado);

  return (
    <LayoutAdmin title={`Editar Expediente ${form.numeroExpediente || `#${id}`}`} subtitle={soloLecturaFondo ? "Modo lectura en datos de fondo (Con Despacho / Aprobado)" : "Modificación de expediente"}>
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">N° Expediente</label>
              <input value={form.numeroExpediente || ""} onChange={(e) => setForm({ ...form, numeroExpediente: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estado || "Ingresado"} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Ingresado">Ingresado</option>
                <option value="En Comisión">En Comisión</option>
                <option value="Con Despacho">Con Despacho</option>
                <option value="Aprobado">Aprobado</option>
                <option value="Rechazado">Rechazado</option>
                <option value="Resuelto">Resuelto</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Comisión</label>
              <select value={form.ID_Comision || ""} onChange={(e) => setForm({ ...form, ID_Comision: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="">Sin asignar</option>
                {comisiones.map((c) => (
                  <option key={c.ID_Comision} value={c.ID_Comision}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Solicitante</label>
              <input disabled={soloLecturaFondo} value={form.solicitante || ""} onChange={(e) => setForm({ ...form, solicitante: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-100" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción</label>
            <textarea disabled={soloLecturaFondo} rows={3} value={form.descripcion || ""} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm disabled:bg-slate-100" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar Cambios</button>
            <button type="button" onClick={() => navigate("/Expediente")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
