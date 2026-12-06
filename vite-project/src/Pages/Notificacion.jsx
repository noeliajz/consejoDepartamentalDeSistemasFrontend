import { useEffect, useState } from "react";
import {
  Send,
  MessageSquare,
  Mail,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Users,
  AlertCircle,
} from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";

export default function Notificacion() {
  const [consejeros, setConsejeros] = useState([]);
  const [reuniones, setReuniones] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);
  const [modo, setModo] = useState("citacion"); // "citacion" | "libre"
  const [idReunion, setIdReunion] = useState("");
  const [forzarDias, setForzarDias] = useState(false);
  const [canalWhatsapp, setCanalWhatsapp] = useState(true);
  const [canalEmail, setCanalEmail] = useState(true);
  const [asunto, setAsunto] = useState("Citación a Sesión — Consejo Departamental de Sistemas UTN-FRT");
  const [mensaje, setMensaje] = useState(
    "UTN-FRT | Consejo Departamental de Sistemas: Se le convoca formalmente a la próxima sesión del Consejo. Por favor confirmar asistencia."
  );
  const [resultadoEnvio, setResultadoEnvio] = useState(null);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const cargarTodo = async () => {
    try {
      const [rCons, rReu, rHist] = await Promise.all([
        api.get("/consejeros"),
        api.get("/reuniones"),
        api.get("/notificaciones"),
      ]);
      const listaCons = rCons.data || [];
      setConsejeros(listaCons);
      setSeleccionados(
        listaCons
          .filter((c) => c.estado === "Activo" && c.tipo === "titular")
          .map((c) => c.ID_Consejero)
      );
      setReuniones(rReu.data || []);
      if (rReu.data?.length > 0 && !idReunion) {
        setIdReunion(String(rReu.data[0].ID_Reunion));
      }
      setHistorial(rHist.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Error al cargar datos de notificaciones."));
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const toggleSeleccion = (idCons) => {
    setSeleccionados((prev) =>
      prev.includes(idCons) ? prev.filter((x) => x !== idCons) : [...prev, idCons]
    );
  };

  const seleccionarActivos = () => {
    setSeleccionados(
      consejeros.filter((c) => c.estado === "Activo").map((c) => c.ID_Consejero)
    );
  };

  const handleEnviar = async (e) => {
    e.preventDefault();
    setError("");
    setResultadoEnvio(null);

    const canales = [];
    if (canalWhatsapp) canales.push("whatsapp");
    if (canalEmail) canales.push("email");
    if (canales.length === 0) {
      setError("Seleccioná al menos un canal (WhatsApp o Email).");
      return;
    }

    try {
      setEnviando(true);
      if (modo === "citacion") {
        if (!idReunion) {
          setError("Seleccioná una reunión para convocar.");
          return;
        }
        const res = await api.post("/citaciones/convocar", {
          ID_Reunion: Number(idReunion),
          canales,
          mensaje,
          asunto,
          forzar: forzarDias,
        });
        setResultadoEnvio({ tipo: "citacion", data: res.data });
      } else {
        if (seleccionados.length === 0) {
          setError("Seleccioná al menos un consejero destinatario.");
          return;
        }
        const res = await api.post("/notificaciones/enviar", {
          consejeroIds: seleccionados,
          canales,
          asunto,
          mensaje,
          soloActivos: false,
        });
        setResultadoEnvio({ tipo: "libre", data: res.data });
      }
      cargarTodo();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setEnviando(false);
    }
  };

  // Extraer enlaces wa.me de resultados
  const enlacesWa = [];
  if (resultadoEnvio?.tipo === "citacion") {
    for (const det of resultadoEnvio.data?.detalle || []) {
      for (const env of det.envios || []) {
        if (env.canal === "WhatsApp" && env.wa_link) {
          enlacesWa.push({ nombre: det.nombre, link: env.wa_link, estado: env.estado, simulado: env.simulado });
        }
      }
    }
  } else if (resultadoEnvio?.tipo === "libre") {
    for (const env of resultadoEnvio.data?.resultados || []) {
      if (env.canal === "WhatsApp" && env.wa_link) {
        enlacesWa.push({ nombre: env.nombre, link: env.wa_link, estado: env.estado, simulado: env.simulado });
      }
    }
  }

  return (
    <LayoutAdmin
      title="Centro de Notificaciones y Citaciones (WhatsApp y Email)"
      subtitle="Envío automático vía WhatsApp Business API (Meta) y SMTP con respaldo wa.me y control de 5 días hábiles"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Formulario de envio */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between">
            <span className="text-sm font-bold flex items-center gap-2">
              <Send className="w-4 h-4 text-sky-300" /> Despachar Notificación / Citación
            </span>
            <div className="flex bg-blue-900/80 rounded-lg p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setModo("citacion")}
                className={`px-3 py-1 rounded-md font-semibold ${modo === "citacion" ? "bg-[#1d63dc] text-white" : "text-blue-200"}`}
              >
                Convocar Reunión
              </button>
              <button
                type="button"
                onClick={() => setModo("libre")}
                className={`px-3 py-1 rounded-md font-semibold ${modo === "libre" ? "bg-[#1d63dc] text-white" : "text-blue-200"}`}
              >
                Mensaje Directo
              </button>
            </div>
          </div>

          <form onSubmit={handleEnviar} className="p-5 space-y-4">
            {error && (
              <div className="bg-blue-50 border border-blue-300 text-[#0a2558] rounded-xl p-3 text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {modo === "citacion" ? (
              <div className="space-y-2 bg-blue-50/70 border border-blue-100 rounded-xl p-4">
                <label className="block text-xs font-semibold text-[#0a2558]">
                  <CalendarDays className="w-3.5 h-3.5 inline mr-1" />
                  Reunión a convocar (solo se citará a consejeros activos sin licencia)
                </label>
                <select
                  value={idReunion}
                  onChange={(e) => setIdReunion(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-sm outline-none"
                >
                  <option value="">Seleccioná una reunión...</option>
                  {reuniones.map((r) => (
                    <option key={r.ID_Reunion} value={r.ID_Reunion}>
                      #{r.ID_Reunion} — {r.tipo} ({r.subtipo || "Ordinaria"}) · {r.fecha} · {r.lugar}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-xs text-slate-600 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={forzarDias}
                    onChange={(e) => setForzarDias(e.target.checked)}
                  />
                  Permitir envío excepcional aunque falten menos de 5 días hábiles
                </label>
              </div>
            ) : (
              <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0a2558]">
                    <Users className="w-3.5 h-3.5 inline mr-1" />
                    Destinatarios ({seleccionados.length} seleccionados)
                  </span>
                  <div className="flex gap-2">
                    <button type="button" onClick={seleccionarActivos} className="text-xs text-[#154696] font-semibold hover:underline">
                      Todos activos
                    </button>
                    <button type="button" onClick={() => setSeleccionados([])} className="text-xs text-slate-500 hover:underline">
                      Limpiar
                    </button>
                  </div>
                </div>
                <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {consejeros.map((c) => (
                    <label
                      key={c.ID_Consejero}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                        seleccionados.includes(c.ID_Consejero)
                          ? "bg-white border-[#154696] text-[#0a2558]"
                          : "bg-white/60 border-blue-100 text-slate-600"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={seleccionados.includes(c.ID_Consejero)}
                        onChange={() => toggleSeleccion(c.ID_Consejero)}
                      />
                      <span className="truncate font-medium">{c.nombreCompleto}</span>
                      <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-[#154696]">
                        {c.estado}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Canales */}
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50/50 cursor-pointer text-xs font-semibold text-[#0a2558]">
                <input
                  type="checkbox"
                  checked={canalWhatsapp}
                  onChange={(e) => setCanalWhatsapp(e.target.checked)}
                />
                <MessageSquare className="w-4 h-4 text-[#154696]" />
                WhatsApp (Meta API + wa.me)
              </label>
              <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50/50 cursor-pointer text-xs font-semibold text-[#0a2558]">
                <input
                  type="checkbox"
                  checked={canalEmail}
                  onChange={(e) => setCanalEmail(e.target.checked)}
                />
                <Mail className="w-4 h-4 text-[#154696]" />
                Correo Electrónico (SMTP)
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Asunto</label>
              <input
                value={asunto}
                onChange={(e) => setAsunto(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mensaje institucional</label>
              <textarea
                rows={4}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {enviando ? "Procesando envíos..." : modo === "citacion" ? "Convocar y Notificar Consejeros" : "Enviar Notificación"}
            </button>
          </form>

          {/* Resultado + enlaces wa.me */}
          {resultadoEnvio && (
            <div className="mx-5 mb-5 p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0a2558]">
                <CheckCircle2 className="w-4 h-4 text-[#154696]" />
                {resultadoEnvio.data?.mensaje}
              </div>
              {enlacesWa.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-600 m-0">
                    Envío directo / respaldo por WhatsApp Web:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {enlacesWa.map((item, idx) => (
                      <a
                        key={idx}
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold no-underline"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {item.nombre}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Historial real en BD */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-[#154696] text-white flex items-center justify-between">
            <h2 className="text-sm font-bold m-0">Historial de Envíos ({historial.length})</h2>
          </div>
          <div className="divide-y divide-blue-50 max-h-[600px] overflow-y-auto">
            {historial.length === 0 ? (
              <p className="p-5 text-sm text-slate-500 m-0">Aún no se registraron notificaciones.</p>
            ) : (
              historial.map((n) => (
                <div key={n.ID_Notificacion} className="p-4 hover:bg-blue-50/40 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0a2558]">
                      {n.usuario_nombre ? `${n.usuario_nombre} ${n.usuario_apellido}` : n.destinatario || "Destinatario"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-[#154696]">
                      {n.canal} · {n.estado}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-700 m-0">{n.asunto}</p>
                  <p className="text-xs text-slate-500 m-0 line-clamp-2">{n.contenido}</p>
                  <p className="text-[11px] text-slate-400 m-0">
                    Fecha: {n.fechaEnvio || "-"} {n.proveedor ? `· Proveedor: ${n.proveedor}` : ""}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </LayoutAdmin>
  );
}
