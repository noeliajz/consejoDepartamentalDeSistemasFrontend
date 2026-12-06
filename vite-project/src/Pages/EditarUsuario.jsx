import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function EditarUsuario() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/usuarios/${id}`)
      .then((res) => setForm({ ...res.data, password: "" }))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setSaving(true);
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      await api.put(`/usuarios/${id}`, payload);
      navigate("/Usuario");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <LayoutAdmin title="Editar Usuario">
        <p className="text-sm text-slate-500">{error || "Cargando..."}</p>
      </LayoutAdmin>
    );
  }

  return (
    <LayoutAdmin title={`Editar Usuario #${id}`} subtitle="Cada modificación queda registrada en el historial de auditoría">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo</label>
              <input type="email" value={form.mail || ""} onChange={(e) => setForm({ ...form, mail: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nueva contraseña (opcional)</label>
              <input type="password" value={form.password || ""} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Dejar vacío para mantener" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rol</label>
              <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="administrador">Administrador</option>
                <option value="director">Director</option>
                <option value="secretaria">Secretaría</option>
                <option value="consejero">Consejero</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
                <option value="Con licencia">Con licencia</option>
                <option value="Bloqueado">Bloqueado</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular</label>
              <input value={form.celular || ""} onChange={(e) => setForm({ ...form, celular: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-sm font-semibold">
              {saving ? "Guardando..." : "Guardar cambios"}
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
