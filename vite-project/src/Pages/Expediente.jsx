import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderPlus,
  Search,
  GitBranch,
  Upload,
  CloudUpload,
  CloudOff,
  RotateCcw,
  Trash2,
  Edit,
  FileDown,
} from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  ALLOWED_FILE_EXTENSIONS,
  LIMITS,
  MAX_FILE_SIZE_MB,
  validateDateRange,
  validateFileUpload,
  validateText,
} from "../utils/validators";

export default function Expediente() {
  const { puedeGestionar, puedeEliminar } = useAuth();
  const [expedientes, setExpedientes] = useState([]);
  const [comisiones, setComisiones] = useState([]);
  const [q, setQ] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [comisionFiltro, setComisionFiltro] = useState("");
  const [desdeFiltro, setDesdeFiltro] = useState("");
  const [hastaFiltro, setHastaFiltro] = useState("");
  const [filtroError, setFiltroError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [modalReingreso, setModalReingreso] = useState(null);
  const [motivoReingreso, setMotivoReingreso] = useState("");
  const [motivoError, setMotivoError] = useState("");
  const [archivoModal, setArchivoModal] = useState(null);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [fileError, setFileError] = useState("");

  const cargar = async () => {
    const errRango = validateDateRange(desdeFiltro, hastaFiltro, "La fecha 'Desde' no puede ser posterior a 'Hasta'.");
    setFiltroError(errRango);
    if (errRango) return;

    try {
      const res = await api.get("/expedientes", {
        params: {
          q: q.trim() || undefined,
          estado: estadoFiltro || undefined,
          categoria: categoriaFiltro || undefined,
          ID_Comision: comisionFiltro || undefined,
          desde: desdeFiltro || undefined,
          hasta: hastaFiltro || undefined,
        },
      });
      setExpedientes(res.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    api.get("/comisiones").then((r) => setComisiones(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cargar();
  }, [estadoFiltro, categoriaFiltro, comisionFiltro]);

  const handleReingresar = async (e) => {
    e.preventDefault();
    const errM = validateText(motivoReingreso, "Motivo / informe de reingreso", {
      required: true,
      min: 5,
      max: LIMITS.motivoReingreso,
    });
    setMotivoError(errM);
    if (errM) return;

    try {
      const res = await api.post(`/expedientes/${modalReingreso.ID_Expediente}/reingresar`, {
        motivo: motivoReingreso.trim(),
      });
      setModalReingreso(null);
      setMotivoReingreso("");
      setMotivoError("");
      setMensaje(
        res.data?.nomenclatura_reingreso
          ? `Expediente reingresado bajo nomenclatura: ${res.data.nomenclatura_reingreso}.`
          : "Expediente reingresado correctamente."
      );
      cargar();
    } catch (err) {
      setMotivoError(getErrorMessage(err));
    }
  };

  const handleSubirAdjunto = async (e) => {
    e.preventDefault();
    const errF = validateFileUpload(fileToUpload);
    setFileError(errF);
    if (errF) return;

    try {
      const fd = new FormData();
      fd.append("file", fileToUpload);
      fd.append("tipo", "inicial");
      await api.post(`/expedientes/${archivoModal.ID_Expediente}/adjuntos`, fd);
      setArchivoModal(null);
      setFileToUpload(null);
      setFileError("");
      setMensaje("Archivo adjuntado correctamente.");
      cargar();
    } catch (err) {
      setFileError(getErrorMessage(err));
    }
  };

  const handleSubirDrive = async (id) => {
    try {
      const res = await api.post(`/expedientes/${id}/drive`);
      setMensaje(res.data?.driveUrl ? `Subido a Drive: ${res.data.driveUrl}` : "Ficha PDF guardada en almacenamiento local (Drive sin autenticar).");
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleEliminarDrive = async (e) => {
    if (!window.confirm(`¿Eliminar el archivo de Google Drive del expediente ${e.numeroExpediente}? El registro en el sistema se conservará (RF-EXP-09).`)) return;
    try {
      await api.delete(`/expedientes/${e.ID_Expediente}/drive`);
      setMensaje("Archivo eliminado de Google Drive (registro preservado en base de datos).");
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar este expediente?")) return;
    try {
      await api.delete(`/expedientes/${id}`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Gestión de Expedientes"
      subtitle="Registro, derivación a comisiones, adjuntos digitales (PDF/DOCX/XLSX/JPG/PNG máx. 10 MB), reingreso y trazabilidad completa"
      actions={
        puedeGestionar && (
          <Link
            to="/NuevoExpediente"
            className="px-4 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold no-underline flex items-center gap-1.5"
          >
            <FolderPlus className="w-4 h-4" /> Nuevo Expediente
          </Link>
        )
      }
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      {/* Filtros (RF-EXP-12) */}
      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5 space-y-2">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2 flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              maxLength={LIMITS.busqueda}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && cargar()}
              placeholder="Buscar por número, descripción, solicitante o DNI..."
              className="outline-none text-sm w-full"
            />
          </div>
          <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            <option value="">Todos los estados</option>
            <option value="Ingresado">Ingresado</option>
            <option value="En Comisión">En Comisión</option>
            <option value="Con Despacho">Con Despacho</option>
            <option value="Aprobado">Aprobado</option>
            <option value="Rechazado">Rechazado</option>
            <option value="Resuelto">Resuelto</option>
          </select>
          <select value={categoriaFiltro} onChange={(e) => setCategoriaFiltro(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            <option value="">Todas las categorías</option>
            <option value="docente">Docente</option>
            <option value="estudiante">Estudiante</option>
            <option value="otros">Otros</option>
          </select>
          <select value={comisionFiltro} onChange={(e) => setComisionFiltro(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
            <option value="">Todas las comisiones</option>
            {comisiones.map((c) => (
              <option key={c.ID_Comision} value={c.ID_Comision}>{c.nombre}</option>
            ))}
          </select>
          <input type="date" value={desdeFiltro} onChange={(e) => setDesdeFiltro(e.target.value)} title="Desde" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
          <input type="date" value={hastaFiltro} onChange={(e) => setHastaFiltro(e.target.value)} title="Hasta" className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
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
                <th className="px-4 py-3">N° Expediente</th>
                <th className="px-4 py-3">Descripción / Trámite</th>
                <th className="px-4 py-3">Solicitante / Resp.</th>
                <th className="px-4 py-3">Comisión</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {expedientes.map((e) => (
                <tr key={e.ID_Expediente} className="hover:bg-blue-50/40">
                  <td className="px-4 py-3 font-bold text-[#154696]">
                    {e.numeroExpediente || `#${e.ID_Expediente}`}
                    <span className="block text-[11px] font-normal text-slate-500 capitalize">
                      {e.categoria} · {e.fechaCreacion || "-"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0a2558] m-0">{e.descripcion}</p>
                    {e.tipoTramite && <p className="text-xs text-slate-500 m-0">{e.tipoTramite}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {e.solicitante || e.responsable || "-"}
                    {e.dniLegajo && <span className="block text-slate-400">DNI/Leg: {e.dniLegajo}</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{e.comision_nombre || "Sin asignar"}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#0a2558]">
                      {e.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                    <Link
                      to={`/Trazabilidad?exp=${e.ID_Expediente}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#154696] hover:bg-blue-100 text-xs font-semibold no-underline"
                      title="Ver trazabilidad"
                    >
                      <GitBranch className="w-3.5 h-3.5" /> Trazabilidad
                    </Link>
                    <button
                      onClick={() => descargarArchivo(`/expedientes/${e.ID_Expediente}/trazabilidad/exportar?formato=pdf`, `Expediente_${e.ID_Expediente}.pdf`)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                      title="Descargar PDF"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                    </button>
                    {puedeGestionar && (
                      <>
                        <button
                          onClick={() => {
                            setArchivoModal(e);
                            setFileToUpload(null);
                            setFileError("");
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-50 text-[#0a2558] hover:bg-sky-100 text-xs font-semibold"
                          title="Adjuntar archivo"
                        >
                          <Upload className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleSubirDrive(e.ID_Expediente)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 text-[#154696] hover:bg-blue-100 text-xs font-semibold"
                          title="Subir a Google Drive"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                        </button>
                        {e.drive_file_id && (
                          <button
                            onClick={() => handleEliminarDrive(e)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold"
                            title="Eliminar archivo de Google Drive (RF-EXP-09)"
                          >
                            <CloudOff className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {e.estado === "Rechazado" && (
                          <button
                            onClick={() => {
                              setModalReingreso(e);
                              setMotivoReingreso("");
                              setMotivoError("");
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1d63dc] text-white text-xs font-semibold"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Reingresar
                          </button>
                        )}
                        <Link
                          to={`/EditarExpediente/${e.ID_Expediente}`}
                          className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold no-underline"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        {puedeEliminar && (
                          <button
                            onClick={() => handleEliminar(e.ID_Expediente)}
                            className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                            title="Eliminar expediente"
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

      {/* Modal Reingreso (RF-EXP-04) */}
      {modalReingreso && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleReingresar} noValidate className="bg-white rounded-2xl shadow-xl border border-blue-100 max-w-md w-full p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0a2558] m-0">
              Reingresar Expediente {modalReingreso.numeroExpediente}
            </h3>
            {modalReingreso.motivoRechazo && (
              <p className="text-xs bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-amber-900 m-0">
                <strong>Motivo de rechazo previo:</strong> {modalReingreso.motivoRechazo}
              </p>
            )}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Informe / documentación anexa *</label>
                <CharCounter value={motivoReingreso} max={LIMITS.motivoReingreso} />
              </div>
              <textarea
                rows={3}
                maxLength={LIMITS.motivoReingreso}
                placeholder="Detalle las correcciones o nuevos informes presentados (mín. 5 caracteres)..."
                value={motivoReingreso}
                onChange={(e) => {
                  setMotivoReingreso(e.target.value);
                  setMotivoError(validateText(e.target.value, "Motivo de reingreso", { required: true, min: 5, max: LIMITS.motivoReingreso }));
                }}
                className={inputClass(motivoError)}
              />
              <FieldError message={motivoError} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalReingreso(null)} className="px-4 py-2 rounded-xl border text-xs">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">Confirmar Reingreso</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Adjunto (RF-EXP-11) */}
      {archivoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleSubirAdjunto} noValidate className="bg-white rounded-2xl shadow-xl border border-blue-100 max-w-md w-full p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0a2558] m-0">
              Adjuntar Archivo a Expediente {archivoModal.numeroExpediente}
            </h3>
            <p className="text-[11px] text-slate-500 m-0">
              Formatos admitidos: {ALLOWED_FILE_EXTENSIONS.join(", ").toUpperCase()} · Tamaño máximo: {MAX_FILE_SIZE_MB} MB.
            </p>
            <div>
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setFileToUpload(f);
                  setFileError(f ? validateFileUpload(f) : "Debe seleccionar un archivo.");
                }}
                className="w-full text-sm"
              />
              <FieldError message={fileError} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setArchivoModal(null)} className="px-4 py-2 rounded-xl border text-xs">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">Subir</button>
            </div>
          </form>
        </div>
      )}
    </LayoutAdmin>
  );
}
