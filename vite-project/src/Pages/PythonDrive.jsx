import { useEffect, useRef, useState } from "react";
import {
  HardDrive,
  Upload,
  Download,
  Trash2,
  RefreshCw,
  ExternalLink,
  Link2,
  Unlink,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
} from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { ALLOWED_FILE_EXTENSIONS, MAX_FILE_SIZE_MB, validateFileUpload } from "../utils/validators";

function formatBytes(bytes) {
  const n = Number(bytes);
  if (!n || Number.isNaN(n)) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export default function PythonDrive() {
  const { puedeGestionar } = useAuth();
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [mensaje, setMensaje] = useState(null); // { tipo: 'ok' | 'error' | 'info', texto, url? }
  const [subiendo, setSubiendo] = useState(false);
  const [conectando, setConectando] = useState(false);
  const inputRef = useRef(null);

  const cargar = async () => {
    try {
      const [rSt, rF] = await Promise.all([api.get("/drive/status"), api.get("/files")]);
      setStatus(rSt.data);
      setFiles(rF.data || []);
    } catch (err) {
      setMensaje({ tipo: "error", texto: getErrorMessage(err) });
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const driveEvt = params.get("drive");
    if (driveEvt === "connected") {
      const cuenta = params.get("cuenta");
      setMensaje({
        tipo: "ok",
        texto: cuenta
          ? `Google Drive conectado correctamente con la cuenta ${cuenta}.`
          : "Google Drive conectado correctamente.",
      });
      window.history.replaceState({}, "", window.location.pathname);
    } else if (driveEvt === "error") {
      const detail = params.get("detail") || "No se completó la autorización con Google.";
      const extra =
        detail.includes("access_denied")
          ? " Verificá que la cuenta consejodepsistemas@gmail.com esté agregada como 'Usuario de prueba' en Google Cloud Console (Pantalla de consentimiento OAuth)."
          : "";
      setMensaje({
        tipo: "error",
        texto: `Error al conectar Google Drive: ${detail}.${extra}`,
      });
      window.history.replaceState({}, "", window.location.pathname);
    }
    cargar();
  }, []);

  const handleConectarDrive = async () => {
    try {
      setConectando(true);
      setMensaje(null);
      const res = await api.get("/drive/auth-url");
      if (res.data?.auth_url) {
        window.location.href = res.data.auth_url;
      } else {
        setMensaje({ tipo: "error", texto: "No se pudo obtener la URL de autorización de Google." });
        setConectando(false);
      }
    } catch (err) {
      setMensaje({ tipo: "error", texto: getErrorMessage(err) });
      setConectando(false);
    }
  };

  const handleDesconectarDrive = async () => {
    if (!window.confirm("¿Seguro que querés desconectar Google Drive? Los próximos archivos se guardarán en respaldo local hasta volver a conectar.")) {
      return;
    }
    try {
      const res = await api.post("/drive/disconnect");
      setMensaje({ tipo: "info", texto: res.data?.mensaje || "Google Drive desconectado." });
      await cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: getErrorMessage(err) });
    }
  };

  const handleUpload = async () => {
    const errFile = validateFileUpload(selectedFile);
    if (errFile) {
      setMensaje({ tipo: "error", texto: errFile });
      return;
    }
    try {
      setSubiendo(true);
      setMensaje(null);
      const fd = new FormData();
      fd.append("file", selectedFile);
      const res = await api.post("/upload", fd);
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setMensaje({
        tipo: "ok",
        texto: res.data?.mensaje || "Archivo subido correctamente.",
        url: res.data?.driveUrl || null,
      });
      await cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: getErrorMessage(err) });
    } finally {
      setSubiendo(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar este archivo?")) return;
    try {
      await api.delete(`/delete/${encodeURIComponent(id)}`);
      setMensaje({ tipo: "ok", texto: "Archivo eliminado correctamente." });
      await cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: getErrorMessage(err) });
    }
  };

  const subtitleText = !status
    ? "Cargando estado..."
    : status.conectado
      ? `Conectado a Google Drive (${status.cuenta || status.cuenta_esperada || "OAuth activo"})${status.folder_name ? ` · Carpeta: ${status.folder_name}` : ""}`
      : `Modo respaldo local (uploads/) · Cuenta configurada: ${status.cuenta_esperada || "consejodepsistemas@gmail.com"}`;

  return (
    <LayoutAdmin
      title="Repositorio Institucional y Google Drive"
      subtitle={subtitleText}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {status?.conectado && status?.folder_url && (
            <a
              href={status.folder_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold no-underline transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5" /> Abrir carpeta en Drive
            </a>
          )}
          {puedeGestionar && status && !status.conectado && (
            <button
              type="button"
              onClick={handleConectarDrive}
              disabled={conectando || !status.credentials_configurado}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              {conectando ? "Redirigiendo a Google..." : "Conectar Google Drive"}
            </button>
          )}
          {puedeGestionar && status?.conectado && (
            <button
              type="button"
              onClick={handleDesconectarDrive}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
            >
              <Unlink className="w-3.5 h-3.5" /> Desconectar
            </button>
          )}
          <button
            type="button"
            onClick={cargar}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0a2558] text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Actualizar
          </button>
        </div>
      }
    >
      {/* Estado de conexión Google Drive */}
      {status && (
        <div
          className={`mb-5 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            status.conectado
              ? "bg-emerald-50/80 border-emerald-200 text-emerald-950"
              : "bg-amber-50/90 border-amber-200 text-amber-950"
          }`}
        >
          <div className="flex items-start gap-3">
            {status.conectado ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="text-xs leading-relaxed">
              {status.conectado ? (
                <>
                  <p className="font-bold text-sm m-0">
                    Google Drive conectado ({status.cuenta || status.cuenta_esperada})
                  </p>
                  <p className="m-0 mt-0.5 text-emerald-800">
                    Todos los archivos que subas aquí (y los documentos generados por el sistema) se guardarán automáticamente en la carpeta{" "}
                    <strong>{status.folder_name || "Mi unidad"}</strong> de Google Drive.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-bold text-sm m-0">
                    Google Drive todavía no está vinculado
                  </p>
                  <p className="m-0 mt-0.5 text-amber-900">
                    Hacé clic en <strong>Conectar Google Drive</strong> e iniciá sesión con{" "}
                    <strong>{status.cuenta_esperada || "consejodepsistemas@gmail.com"}</strong> para autorizar la subida directa de archivos a la nube.
                  </p>
                </>
              )}
            </div>
          </div>

          {puedeGestionar && !status.conectado && (
            <button
              type="button"
              onClick={handleConectarDrive}
              disabled={conectando || !status.credentials_configurado}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
            >
              <Link2 className="w-4 h-4" />
              {conectando ? "Abriendo Google..." : "Autorizar con Google"}
            </button>
          )}
        </div>
      )}

      {mensaje && (
        <div
          className={`mb-4 p-3.5 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
            mensaje.tipo === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : mensaje.tipo === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-sky-50 border-sky-200 text-[#0a2558]"
          }`}
        >
          <span>{mensaje.texto}</span>
          {mensaje.url && (
            <a
              href={mensaje.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 no-underline"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Abrir en Google Drive
            </a>
          )}
        </div>
      )}

      {puedeGestionar && (
        <div className="bg-white rounded-2xl border border-blue-100 p-5 mb-6 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png"
              onChange={(e) => {
                const f = e.target.files?.[0] || null;
                setSelectedFile(f);
                if (f) {
                  const errF = validateFileUpload(f);
                  if (errF) setMensaje({ tipo: "error", texto: errF });
                  else setMensaje(null);
                }
              }}
              className="text-sm flex-1 min-w-[220px]"
            />
            <button
              type="button"
              onClick={handleUpload}
              disabled={subiendo}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
            >
              <Upload className="w-4 h-4" />
              {subiendo ? "Subiendo..." : status?.conectado ? "Subir a Google Drive" : "Subir Archivo"}
            </button>
          </div>
          <p className="text-[11px] text-slate-500 m-0">
            Formatos permitidos: {ALLOWED_FILE_EXTENSIONS.join(", ").toUpperCase()} · Tamaño máximo: {MAX_FILE_SIZE_MB} MB (RF-EXP-11 / RNF-RD-06).
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between gap-2 text-sm font-bold">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-sky-300" /> Archivos Almacenados ({files.length})
          </div>
          {status?.conectado && (
            <span className="text-[11px] font-medium text-sky-200">
              Sincronizado con Google Drive
            </span>
          )}
        </div>
        <div className="divide-y divide-blue-50">
          {files.length === 0 ? (
            <p className="p-5 text-sm text-slate-500 m-0">No hay archivos subidos todavía.</p>
          ) : (
            files.map((f) => {
              const sizeStr = formatBytes(f.size);
              const fechaStr = f.modifiedTime
                ? new Date(f.modifiedTime).toLocaleString("es-AR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })
                : "";
              return (
                <div
                  key={f.id}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0a2558] m-0 break-all">{f.name}</p>
                    <p className="text-xs text-slate-500 m-0 flex flex-wrap items-center gap-2 mt-0.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          f.storage === "local"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {f.storage === "local" ? "Almacenamiento local" : "Google Drive"}
                      </span>
                      {sizeStr && <span>{sizeStr}</span>}
                      {fechaStr && <span>· {fechaStr}</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {f.webViewLink && (
                      <a
                        href={f.webViewLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold no-underline transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Ver en Drive
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => descargarArchivo(`/download/${encodeURIComponent(f.id)}`, f.name)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#154696] text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Descargar
                    </button>
                    {puedeGestionar && (
                      <button
                        type="button"
                        onClick={() => handleDelete(f.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </LayoutAdmin>
  );
}
