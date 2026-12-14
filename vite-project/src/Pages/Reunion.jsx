import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Eye, Edit, Trash2, AlertTriangle, Bell } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Reunion() {
  const { puedeGestionar, puedeEliminar } = useAuth();
  const [reuniones, setReuniones] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [subtipo, setSubtipo] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const [rR, rRes] = await Promise.all([
        api.get("/reuniones", { params: { subtipo: subtipo || undefined } }),
        api.get("/reuniones/resumen-anual"),
      ]);
      setReuniones(rR.data || []);
      setResumen(rRes.data);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, [subtipo]);

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar esta reunión?")) return;
    try {
      await api.delete(`/reuniones/${id}`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Reuniones y Sesiones del Consejo"
      subtitle="Control de reuniones ordinarias/extraordinarias, quórum, asistencia, ODD y cierre formal"
      actions={
        puedeGestionar && (
          <>
            <Link
              to="/Notificacion"
              className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-[#0a2558] text-xs font-semibold no-underline flex items-center gap-1.5"
            >
              <Bell className="w-3.5 h-3.5" /> Convocar WhatsApp/Email
            </Link>
            <Link
              to="/NuevaReunion"
              className="px-4 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold no-underline flex items-center gap-1.5"
            >
              <CalendarPlus className="w-4 h-4" /> Nueva Reunión
            </Link>
          </>
        )
      }
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-[#0a2558]">{mensaje}</div>}

      {resumen && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div className="bg-white rounded-2xl border border-blue-100 p-4">
            <p className="text-xs text-slate-500 m-0">Ordinarias {resumen.anio}</p>
            <p className="text-2xl font-extrabold text-[#0a2558] m-0 mt-1">
              {resumen.ordinarias} / {resumen.limite_ordinarias}
            </p>
            {resumen.limite_alcanzado && (
              <p className="text-xs font-semibold text-[#154696] mt-1 mb-0 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Límite anual alcanzado
              </p>
            )}
          </div>
          <div className="bg-white rounded-2xl border border-blue-100 p-4">
            <p className="text-xs text-slate-500 m-0">Extraordinarias {resumen.anio}</p>
            <p className="text-2xl font-extrabold text-[#154696] m-0 mt-1">{resumen.extraordinarias}</p>
          </div>
          <div className="bg-white rounded-2xl border border-blue-100 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 m-0">Filtrar por subtipo</p>
              <select value={subtipo} onChange={(e) => setSubtipo(e.target.value)} className="mt-1 px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="">Todas</option>
                <option value="Ordinaria">Ordinaria</option>
                <option value="Extraordinaria">Extraordinaria</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#0a2558] text-white text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo / Subtipo</th>
                <th className="px-4 py-3">Lugar</th>
                <th className="px-4 py-3">Quórum</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {reuniones.map((r) => (
                <tr key={r.ID_Reunion} className="hover:bg-blue-50/40">
                  <td className="px-4 py-3 font-bold text-[#0a2558]">
                    {r.fecha}
                    {r.horaProgramada && <span className="block text-xs font-normal text-slate-500">{r.horaProgramada} hs</span>}
                  </td>
                  <td className="px-4 py-3">
                    {r.tipo} · <span className="text-[#154696] font-semibold">{r.subtipo || "Ordinaria"}</span>
                    {r.comision_nombre && <span className="block text-xs text-slate-500">{r.comision_nombre}</span>}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.lugar}</td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {r.quorumPresente ?? 0} / {r.quorumRequerido ?? 0} presentes
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#0a2558]">
                      {r.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <Link
                      to={`/VerReunion/${r.ID_Reunion}`}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#154696] text-white text-xs font-semibold no-underline"
                    >
                      <Eye className="w-3.5 h-3.5" /> Operar / Ver
                    </Link>
                    {puedeGestionar && r.estado !== "Cerrada" && (
                      <>
                        <Link
                          to={`/EditarReunion/${r.ID_Reunion}`}
                          className="inline-flex items-center px-2 py-1 rounded-lg bg-blue-50 text-[#154696] text-xs font-semibold no-underline"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        {puedeEliminar && (
                          <button
                            onClick={() => handleEliminar(r.ID_Reunion)}
                            className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                            title="Eliminar reunión"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LayoutAdmin>
  );
}
