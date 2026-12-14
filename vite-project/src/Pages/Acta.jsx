import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus, CheckCircle, FileDown, CloudUpload, CloudOff, Edit, Trash2, Bell } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Acta() {
  const { puedeGestionar, puedeAprobarActa, puedeEliminar } = useAuth();
  const [actas, setActas] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const res = await api.get("/actas-reunion");
      setActas(res.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleAprobar = async (a) => {
    if (!window.confirm(`¿Aprobar formalmente el Acta N° ${a.numeroActa}? Luego quedará bloqueada (solo lectura).`)) return;
    try {
      await api.post(`/actas-reunion/${a.ID_Acta}/aprobar`, {});
      setMensaje(`Acta N° ${a.numeroActa} aprobada.`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleDrive = async (id) => {
    try {
      const res = await api.post(`/actas-reunion/${id}/drive`);
      setMensaje(res.data?.driveUrl ? `Acta subida a Drive: ${res.data.driveUrl}` : "PDF del acta guardado en almacenamiento local.");
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleEliminarDrive = async (a) => {
    if (!window.confirm(`¿Eliminar el PDF del Acta N° ${a.numeroActa} de Google Drive? El estado en el sistema no cambiará (RF-AC-07).`)) return;
    try {
      await api.delete(`/actas-reunion/${a.ID_Acta}/drive`);
      setMensaje(`Acta N° ${a.numeroActa} desvinculada de Google Drive.`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Eliminar este borrador de acta?")) return;
    try {
      await api.delete(`/actas-reunion/${id}`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Actas de Reuniones del Consejo"
      subtitle="Generación automática al cerrar sesión, aprobación en sesión siguiente, PDF institucional y Google Drive"
      actions={
        <>
          {puedeGestionar && (
            <>
              <Link to="/Notificacion" className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-[#0a2558] text-xs font-semibold no-underline flex items-center gap-1">
                <Bell className="w-3.5 h-3.5" /> Notificar
              </Link>
              <Link to="/NuevaActa" className="px-4 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold no-underline flex items-center gap-1.5">
                <FilePlus className="w-4 h-4" /> Nueva Acta
              </Link>
            </>
          )}
        </>
      }
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#0a2558] text-white text-xs uppercase">
              <tr>
                <th className="px-4 py-3">N° Acta</th>
                <th className="px-4 py-3">Reunión</th>
                <th className="px-4 py-3">Resumen</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {actas.map((a) => (
                <tr key={a.ID_Acta} className="hover:bg-blue-50/40">
                  <td className="px-4 py-3 font-bold text-[#154696]">
                    Acta N° {a.numeroActa}
                    {a.fechaAprobacion && <span className="block text-[11px] font-normal text-slate-500">Aprob.: {a.fechaAprobacion}</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    #{a.ID_Reunion} · {a.reunion_tipo || "Consejo"} ({a.fecha_reunion || "-"})
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 max-w-md truncate">{a.descripcion}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${a.aprobada ? "bg-[#154696] text-white" : "bg-blue-100 text-[#0a2558]"}`}>
                      {a.estadoTexto}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => descargarArchivo(`/actas-reunion/${a.ID_Acta}/pdf`, `Acta_${a.numeroActa}.pdf`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#154696] text-xs font-semibold"
                    >
                      <FileDown className="w-3.5 h-3.5" /> PDF
                    </button>
                    {puedeGestionar && (
                      <>
                        <button
                          onClick={() => handleDrive(a.ID_Acta)}
                          disabled={!a.aprobada}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${
                            a.aprobada
                              ? "bg-sky-50 text-[#0a2558] hover:bg-sky-100"
                              : "bg-slate-100 text-slate-400 cursor-not-allowed"
                          }`}
                          title={a.aprobada ? "Subir acta aprobada a Drive (RF-AC-06)" : "Solo se pueden subir a Drive actas en estado Aprobada (RF-AC-06)"}
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                        </button>
                        {a.drive_file_id && (
                          <button
                            onClick={() => handleEliminarDrive(a)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold"
                            title="Eliminar de Google Drive (RF-AC-07)"
                          >
                            <CloudOff className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {!a.aprobada && (
                          <>
                            {puedeAprobarActa && (
                              <button
                                onClick={() => handleAprobar(a)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0a2558] text-white text-xs font-semibold"
                                title="Aprobar acta (Director o Administrador — RF-AC-04)"
                              >
                                <CheckCircle className="w-3.5 h-3.5" /> Aprobar
                              </button>
                            )}
                            <Link to={`/EditarActa/${a.ID_Acta}`} className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs no-underline" title="Editar borrador">
                              <Edit className="w-3.5 h-3.5" />
                            </Link>
                            {puedeEliminar && (
                              <button onClick={() => handleEliminar(a.ID_Acta)} className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs" title="Eliminar borrador">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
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
