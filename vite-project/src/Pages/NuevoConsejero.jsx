import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function NuevoConsejero() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState([]);
  const [constituciones, setConstituciones] = useState([]);
  const [form, setForm] = useState({
    ID_Usuario: "",
    ID_Constitucion: "",
    fechaInicioMandato: new Date().toISOString().slice(0, 10),
    fechaFinMandato: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/usuarios"), api.get("/constituciones")])
      .then(([rU, rC]) => {
        setUsuarios(rU.data || []);
        setConstituciones(rC.data || []);
        if (rC.data?.length) {
          setForm((prev) => ({ ...prev, ID_Constitucion: String(rC.data[0].ID_Constitucion) }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.ID_Usuario) {
      setError("Seleccioná un usuario existente.");
      return;
    }
    try {
      await api.post("/consejeros", {
        ID_Usuario: Number(form.ID_Usuario),
        ID_Constitucion: form.ID_Constitucion ? Number(form.ID_Constitucion) : undefined,
        fechaInicioMandato: form.fechaInicioMandato,
        fechaFinMandato: form.fechaFinMandato || null,
      });
      navigate("/Consejero");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin title="Registrar Nuevo Consejero" subtitle="Asociación de un usuario al padrón del Consejo Departamental">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Usuario *</label>
            <select value={form.ID_Usuario} onChange={(e) => setForm({ ...form, ID_Usuario: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="">Seleccionar usuario...</option>
              {usuarios.map((u) => (
                <option key={u.ID_Usuario} value={u.ID_Usuario}>
                  {u.nombre} {u.apellido} ({u.claustro} · {u.tipo} · {u.rol})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Constitución</label>
            <select value={form.ID_Constitucion} onChange={(e) => setForm({ ...form, ID_Constitucion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              {constituciones.map((c) => (
                <option key={c.ID_Constitucion} value={c.ID_Constitucion}>
                  #{c.ID_Constitucion} — {c.descripcion} ({c.estado})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Inicio Mandato</label>
              <input type="date" value={form.fechaInicioMandato} onChange={(e) => setForm({ ...form, fechaInicioMandato: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fin Mandato</label>
              <input type="date" value={form.fechaFinMandato} onChange={(e) => setForm({ ...form, fechaFinMandato: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar</button>
            <button type="button" onClick={() => navigate("/Consejero")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
