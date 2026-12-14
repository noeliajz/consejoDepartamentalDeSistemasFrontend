import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Gavel, FileDown, CloudUpload, CloudOff, Edit, Trash2, Search } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { FieldError } from "../Components/FormFieldFeedback";
import { validateDateRange, validateInteger } from "../utils/validators";

export default function Disposicion() {
  const { puedeGestionar } = useAuth();
  const [disposiciones, setDisposiciones] = useState([]);
  const [filtros, setFiltros] = useState({ numero: "", tipo: "", anio: "", desde: "", hasta: "" });
  const [filtroError, setFiltroError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    const errAnio = validateInteger(filtros.anio, "Año", { min: 2000, max: 2100 });
    const errNum = validateInteger(filtros.numero, "Número", { min: 1, max: 999999 });
    const errRango = validateDateRange(filtros.desde, filtros.hasta, "La fecha 'Desde' no puede ser posterior a 'Hasta'.");
    const errMsg = errNum || errAnio || errRango;
    setFiltroError(errMsg);
    if (errMsg) return;

    try {
      const res = await api.get("/disposiciones", {
        params: {
          numero: filtros.numero || undefined,
          tipo: filtros.tipo || undefined,
          anio: filtros.anio || undefined,
          desde: filtros.desde || undefined,
          hasta: filtros.hasta || undefined,
        },
      });
      setDisposiciones(res.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, [filtros.tipo]);

  const handleDrive = async (id) => {
    try {
      const res = await api.post(`/disposiciones/${id}/drive`);
      setMensaje(res.data?.driveUrl ? `Subida a Drive: ${res.data.driveUrl}` : "PDF guardado en almacenamiento local.");
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleEliminarDrive = async (d) => {
    if (!window.confirm(`¿Eliminar la Disposición ${d.numero}/${d.anio} de Google Drive? El registro en el sistema se conservará (RF-DISP-06).`)) return;
    try {
      await api.delete(`/disposiciones/${d.ID_Disposicion}/drive`);
      setMensaje(`Disposición ${d.numero}/${d.anio} desvinculada de Google Drive.`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleEliminar = async (d) => {
    if (!window.confirm(`¿Eliminar disposición borrador ${d.numero}/${d.anio}?`)) return;
    try {
      await api.delete(`/disposiciones/${d.ID_Disposicion}`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Disposiciones de Consejo y Dirección"
      subtitle="Búsqueda por número, tipo, año y rango de fechas (RF-DISP-09); exportación PDF institucional UTN-FRT y Google Drive"
      actions={
        puedeGestionar && (
          <Link to="/NuevaDisposicion" className="px-4 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold no-underline flex items-center gap-1.5">
            <Gavel className="w-4 h-4" /> Nueva Disposición
          </Link>
        )
      }
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5 space-y-2">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="number"
              min={1}
              max={999999}
              placeholder="Número"
              value={filtros.numero}
              onChange={(e) => setFiltros({ ...filtros, numero: e.target.value })}
              className="outline-none text-sm w-24"
            />
          </div>
          <select value={filtros.tipo} onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            <option value="">Todos los tipos</option>
            <option value="Consejo">Consejo</option>
            <option value="Direccion">Dirección</option>
          </select>
          <input
            type="number"
            min={2000}
            max={2100}
            placeholder="Año (2026)"
            value={filtros.anio}
            onChange={(e) => setFiltros({ ...filtros, anio: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm w-28"
          />
          <input type="date" value={filtros.desde} onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })} title="Desde" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
          <input type="date" value={filtros.hasta} onChange={(e) => setFiltros({ ...filtros, hasta: e.target.value })} title="Hasta" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
          <button onClick={cargar} className="px-4 py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">
            Buscar
          </button>
        </div>
        <FieldError message={filtroError} />
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#0a2558] text-white text-xs uppercase">
              <tr>
                <th className="px-4 py-3">N° / Año</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {disposiciones.map((d) => {
                const esEditable = String(d.estado || "Borrador").toLowerCase() === "borrador" && !d.drive_file_id;
                return (
                  <tr key={d.ID_Disposicion} className="hover:bg-blue-50/40">
                    <td className="px-4 py-3 font-bold text-[#154696]">
                      {d.numero} / {d.anio}
                      {d.fecha && <span className="block text-[11px] font-normal text-slate-500">{d.fecha}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-[#0a2558]">
                        {d.tipo || "Consejo"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 max-w-lg">{d.descripcion}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#0a2558]">
                      {d.estado || "Borrador"}
                      {d.drive_file_id && <span className="block text-[10px] text-emerald-700">En Google Drive</span>}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => descargarArchivo(`/disposiciones/${d.ID_Disposicion}/pdf`, `Disposicion_${d.numero}_${d.anio}.pdf`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#154696] text-xs font-semibold"
                      >
                        <FileDown className="w-3.5 h-3.5" /> PDF
                      </button>
                      {puedeGestionar && (
                        <>
                          <button onClick={() => handleDrive(d.ID_Disposicion)} className="inline-flex items-center px-2 py-1 rounded-lg bg-sky-50 text-[#0a2558] text-xs" title="Subir a Drive">
                            <CloudUpload className="w-3.5 h-3.5" />
                          </button>
                          {d.drive_file_id && (
                            <button onClick={() => handleEliminarDrive(d)} className="inline-flex items-center px-2 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs" title="Eliminar de Drive (RF-DISP-06)">
                              <CloudOff className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {esEditable && (
                            <>
                              <Link to={`/EditarDisposicion/${d.ID_Disposicion}`} className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs no-underline" title="Editar borrador">
                                <Edit className="w-3.5 h-3.5" />
                              </Link>
                              <button onClick={() => handleEliminar(d)} className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs" title="Eliminar borrador">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </LayoutAdmin>
  );
}
