import { useEffect, useRef, useState } from "react";
import { HardDrive, Upload, Download, Trash2, RefreshCw } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function PythonDrive() {
  const { puedeGestionar } = useAuth();
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const inputRef = useRef(null);

  const cargar = async () => {
    try {
      const [rSt, rF] = await Promise.all([api.get("/drive/status"), api.get("/files")]);
      setStatus(rSt.data);
      setFiles(rF.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      setMensaje("Seleccioná un archivo primero.");
      return;
    }
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const res = await api.post("/upload", fd);
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setMensaje(res.data?.mensaje || "Archivo subido correctamente.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar este archivo?")) return;
    try {
      await api.delete(`/delete/${encodeURIComponent(id)}`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Repositorio Institucional y Google Drive"
      subtitle={
        status
          ? `Estado: ${status.conectado ? "Conectado a Google Drive API" : "Modo respaldo local (uploads/)"}`
          : "Cargando estado..."
      }
      actions={
        <button onClick={cargar} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-[#0a2558] text-xs font-semibold">
          <RefreshCw className="w-3.5 h-3.5" /> Actualizar
        </button>
      }
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      {puedeGestionar && (
        <div className="bg-white rounded-2xl border border-blue-100 p-5 mb-6 flex flex-wrap items-center gap-3">
          <input ref={inputRef} type="file" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="text-sm flex-1" />
          <button onClick={handleUpload} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">
            <Upload className="w-4 h-4" /> Subir Archivo
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center gap-2 text-sm font-bold">
          <HardDrive className="w-4 h-4 text-sky-300" /> Archivos Almacenados ({files.length})
        </div>
        <div className="divide-y divide-blue-50">
          {files.length === 0 ? (
            <p className="p-5 text-sm text-slate-500 m-0">No hay archivos subidos todavía.</p>
          ) : (
            files.map((f) => (
              <div key={f.id} className="px-5 py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#0a2558] m-0">{f.name}</p>
                  <p className="text-xs text-slate-500 m-0">
                    Origen: {f.storage === "local" ? "Almacenamiento local" : "Google Drive"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => descargarArchivo(`/download/${encodeURIComponent(f.id)}`, f.name)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-[#154696] text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> Descargar
                  </button>
                  {puedeGestionar && (
                    <button
                      onClick={() => handleDelete(f.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Eliminar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </LayoutAdmin>
  );
}
