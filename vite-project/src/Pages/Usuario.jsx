import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, Unlock, Trash2, Edit, Search } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function Usuario() {
  const [usuarios, setUsuarios] = useState([]);
  const [q, setQ] = useState("");
  const [rolFiltro, setRolFiltro] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const cargar = async () => {
    try {
      setLoading(true);
      const res = await api.get("/usuarios", { params: { q: q || undefined, rol: rolFiltro || undefined } });
      setUsuarios(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, [rolFiltro]);

  const handleDesbloquear = async (id) => {
    try {
      await api.post(`/usuarios/${id}/desbloquear`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar este usuario?")) return;
    try {
      await api.delete(`/usuarios/${id}`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Gestión de Usuarios y Roles"
      subtitle="Administración de cuentas, permisos institucionales y reactivación de usuarios bloqueados"
      actions={
        <Link
          to="/NuevoUsuario"
          className="px-4 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold no-underline flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" /> Nuevo Usuario
        </Link>
      }
    >
      {error && <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-300 text-xs text-[#0a2558]">{error}</div>}

      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2 flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && cargar()}
            placeholder="Buscar por nombre, apellido o correo..."
            className="outline-none text-sm w-full"
          />
        </div>
        <select
          value={rolFiltro}
          onChange={(e) => setRolFiltro(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">Todos los roles</option>
          <option value="administrador">Administrador</option>
          <option value="director">Director</option>
          <option value="secretaria">Secretaría</option>
          <option value="consejero">Consejero</option>
        </select>
        <button
          onClick={cargar}
          className="px-4 py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold"
        >
          Buscar
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#0a2558] text-white text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3">Claustro / Tipo</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {loading ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">Cargando usuarios...</td></tr>
              ) : usuarios.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">Sin resultados.</td></tr>
              ) : (
                usuarios.map((u) => (
                  <tr key={u.ID_Usuario} className="hover:bg-blue-50/40">
                    <td className="px-4 py-3 font-semibold text-[#0a2558]">
                      {u.nombre} {u.apellido}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.mail}</td>
                    <td className="px-4 py-3 capitalize text-slate-600">
                      {u.claustro} · {u.tipo}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#154696] capitalize">
                        {u.rol}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          u.estado === "Activo"
                            ? "bg-sky-100 text-[#0a2558]"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {u.estado} {u.bloqueado ? "(Bloqueado)" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      {(u.bloqueado || u.estado === "Bloqueado") && (
                        <button
                          onClick={() => handleDesbloquear(u.ID_Usuario)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
                        >
                          <Unlock className="w-3.5 h-3.5" /> Desbloquear
                        </button>
                      )}
                      <Link
                        to={`/EditarUsuario/${u.ID_Usuario}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#154696] hover:bg-blue-100 text-xs font-semibold no-underline"
                      >
                        <Edit className="w-3.5 h-3.5" /> Editar
                      </Link>
                      <button
                        onClick={() => handleEliminar(u.ID_Usuario)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </LayoutAdmin>
  );
}
