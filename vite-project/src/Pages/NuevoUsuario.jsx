import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function NuevoUsuario() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    mail: "",
    password: "",
    celular: "",
    claustro: "Docente",
    tipo: "titular",
    rol: "consejero",
    estado: "Activo",
    mandato_anios: 2,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nombre.trim() || !form.apellido.trim() || !form.mail.trim() || !form.password) {
      setError("Nombre, apellido, correo y contraseña inicial son obligatorios.");
      return;
    }
    try {
      setSaving(true);
      await api.post("/usuarios", form);
      navigate("/Usuario");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutAdmin title="Crear Nuevo Usuario" subtitle="Alta administrativa con asignación de rol institucional">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-2xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre *</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido *</label>
              <input name="apellido" value={form.apellido} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo *</label>
              <input type="email" name="mail" value={form.mail} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contraseña inicial *</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular</label>
              <input name="celular" value={form.celular} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Claustro</label>
              <select name="claustro" value={form.claustro} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Docente">Docente</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Graduado">Graduado</option>
                <option value="NoDocente">No Docente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rol</label>
              <select name="rol" value={form.rol} onChange={handleChange} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="administrador">Administrador</option>
                <option value="director">Director</option>
                <option value="secretaria">Secretaría</option>
                <option value="consejero">Consejero</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-sm font-semibold">
              {saving ? "Guardando..." : "Guardar Usuario"}
            </button>
            <button type="button" onClick={() => navigate("/Usuario")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-600">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
