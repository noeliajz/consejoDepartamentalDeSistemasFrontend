import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  MessageSquare,
  Mail,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Users,
  AlertCircle,
  AlertTriangle,
  Info,
} from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, validateText } from "../utils/validators";

const FERIADOS_FIJOS_AR = new Set([
  "01-01",
  "03-24",
  "04-02",
  "05-01",
  "05-25",
  "06-20",
  "07-09",
  "12-08",
  "12-25",
]);

function calcularDiasHabilesLocal(fechaStr) {
  if (!fechaStr) return 0;
  const parts = String(fechaStr).slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const destino = new Date(parts[0], parts[1] - 1, parts[2]);
  destino.setHours(0, 0, 0, 0);
  if (destino <= hoy) return 0;
  let dias = 0;
  const actual = new Date(hoy);
  actual.setDate(actual.getDate() + 1);
  while (actual <= destino) {
    const dow = actual.getDay();
    const mmdd = `${String(actual.getMonth() + 1).padStart(2, "0")}-${String(actual.getDate()).padStart(2, "0")}`;
    if (dow !== 0 && dow !== 6 && !FERIADOS_FIJOS_AR.has(mmdd)) {
      dias += 1;
    }
    actual.setDate(actual.getDate() + 1);
  }
  return dias;
}

export default function Notificacion() {
  const [consejeros, setConsejeros] = useState([]);
  const [reuniones, setReuniones] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [configStatus, setConfigStatus] = useState(null);
  const [seleccionados, setSeleccionados] = useState([]);
  const [modo, setModo] = useState("citacion"); // "citacion" | "libre"
  const [idReunion, setIdReunion] = useState("");
  const [forzarDias, setForzarDias] = useState(false);
  const [requiereForzarError, setRequiereForzarError] = useState(false);
  const [canalWhatsapp, setCanalWhatsapp] = useState(true);
  const [canalEmail, setCanalEmail] = useState(true);
  const [abrirWhatsappAuto, setAbrirWhatsappAuto] = useState(true);
  const [asunto, setAsunto] = useState("Citación a Sesión — Consejo Departamental de Sistemas UTN-FRT");
  const [mensaje, setMensaje] = useState(
    "UTN-FRT | Consejo Departamental de Sistemas: Se le convoca formalmente a la próxima sesión del Consejo. Por favor confirmar asistencia."
  );
  const [resultadoEnvio, setResultadoEnvio] = useState(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [enviando, setEnviando] = useState(false);
  const inicializadoRef = useRef(false);
  const resultadoRef = useRef(null);
  const errorRef = useRef(null);

  const cargarTodo = async () => {
    try {
      const [rCons, rReu, rHist, rCfg] = await Promise.all([
        api.get("/consejeros"),
        api.get("/reuniones"),
        api.get("/notificaciones"),
        api.get("/notificaciones/config-status").catch(() => ({ data: null })),
      ]);
      const listaCons = rCons.data || [];
      setConsejeros(listaCons);
      if (!inicializadoRef.current) {
        setSeleccionados(
          listaCons
            .filter((c) => c.estado === "Activo" && c.tipo === "titular")
            .map((c) => c.ID_Consejero)
        );
      }
      const listaReu = rReu.data || [];
      setReuniones(listaReu);
      if (listaReu.length > 0 && !idReunion) {
        const abierta = listaReu.find((r) => r.estado !== "Cerrada") || listaReu[0];
        setIdReunion(String(abierta.ID_Reunion));
      }
      setHistorial(rHist.data || []);
      if (rCfg?.data) setConfigStatus(rCfg.data);
      inicializadoRef.current = true;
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

  const reunionSeleccionada = reuniones.find((r) => String(r.ID_Reunion) === String(idReunion)) || null;
  const diasHabilesReunion = reunionSeleccionada
    ? typeof reunionSeleccionada.dias_habiles_restantes === "number"
      ? reunionSeleccionada.dias_habiles_restantes
      : calcularDiasHabilesLocal(reunionSeleccionada.fecha)
    : null;
  const esOrdinariaSinAnticipacion =
    modo === "citacion" &&
    reunionSeleccionada &&
    (reunionSeleccionada.subtipo || "Ordinaria") === "Ordinaria" &&
    diasHabilesReunion !== null &&
    diasHabilesReunion < 5;

  const ejecutarEnvio = async (forzarOverride = null) => {
    setError("");
    setRequiereForzarError(false);
    setResultadoEnvio(null);

    const canales = [];
    if (canalWhatsapp) canales.push("whatsapp");
    if (canalEmail) canales.push("email");
    if (canales.length === 0) {
      setError("Seleccioná al menos un canal (WhatsApp o Email).");
      return;
    }

    const usarForzar = forzarOverride !== null ? forzarOverride : forzarDias;

    if (modo === "citacion" && !idReunion) {
      setError("Seleccioná una reunión para convocar.");
      return;
    }
    if (modo !== "citacion" && seleccionados.length === 0) {
      setError("Seleccioná al menos un consejero destinatario.");
      return;
    }
    const errAsunto = validateText(asunto, "Asunto", { required: true, min: 3, max: LIMITS.notifAsunto });
    const errMsg = validateText(mensaje, "Mensaje institucional", { required: true, min: 5, max: LIMITS.notifMensaje });
    setFieldErrors({ asunto: errAsunto, mensaje: errMsg });
    if (errAsunto || errMsg) {
      setError(errAsunto || errMsg);
      return;
    }

    // Abrir la pestaña de forma síncrona al clic para evitar el bloqueador de ventanas emergentes del navegador
    let popupWa = null;
    if (canalWhatsapp && abrirWhatsappAuto && !(esOrdinariaSinAnticipacion && !usarForzar)) {
      popupWa = window.open("about:blank", "_blank");
      if (popupWa) {
        try {
          popupWa.document.title = "Abriendo WhatsApp Web...";
          popupWa.document.body.innerHTML =
            "<p style='font-family:sans-serif;padding:24px;color:#0a2558'>Preparando notificación por WhatsApp Web...</p>";
        } catch {
          // ignorar si el navegador restringe acceso al documento
        }
      }
    }

    try {
      setEnviando(true);
      let linksParaAbrir = [];
      if (modo === "citacion") {
        const res = await api.post(
          "/citaciones/convocar",
          {
            ID_Reunion: Number(idReunion),
            canales,
            mensaje,
            asunto,
            forzar: usarForzar,
          },
          { timeout: 60000 }
        );
        setResultadoEnvio({ tipo: "citacion", data: res.data });
        linksParaAbrir = [
          ...new Set(
            (res.data?.detalle || [])
              .flatMap((d) => d.envios || [])
              .filter((ev) => ev.canal === "WhatsApp" && ev.wa_link)
              .map((ev) => ev.wa_link)
          ),
        ];
      } else {
        const res = await api.post(
          "/notificaciones/enviar",
          {
            consejeroIds: seleccionados,
            canales,
            asunto,
            mensaje,
            soloActivos: false,
          },
          { timeout: 60000 }
        );
        setResultadoEnvio({ tipo: "libre", data: res.data });
        linksParaAbrir = [
          ...new Set(
            (res.data?.resultados || [])
              .filter((ev) => ev.canal === "WhatsApp" && ev.wa_link)
              .map((ev) => ev.wa_link)
          ),
        ];
      }
      if (abrirWhatsappAuto && linksParaAbrir.length > 0) {
        if (popupWa && !popupWa.closed) {
          popupWa.location.href = linksParaAbrir[0];
        } else {
          window.open(linksParaAbrir[0], "_blank", "noopener,noreferrer");
        }
        linksParaAbrir.slice(1).forEach((url, idx) => {
          setTimeout(() => {
            window.open(url, "_blank", "noopener,noreferrer");
          }, (idx + 1) * 700);
        });
      } else if (popupWa && !popupWa.closed) {
        popupWa.close();
      }
      await cargarTodo();
      setTimeout(() => {
        resultadoRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    } catch (err) {
      if (popupWa && !popupWa.closed) {
        popupWa.close();
      }
      const respData = err?.response?.data;
      const esErrorAnticipacion =
        modo === "citacion" &&
        !usarForzar &&
        (respData?.requiere_forzar ||
          (typeof respData?.dias_habiles === "number" &&
            typeof respData?.minimo_requerido === "number" &&
            respData.dias_habiles < respData.minimo_requerido));
      setRequiereForzarError(Boolean(esErrorAnticipacion));
      setError(getErrorMessage(err));
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 50);
    } finally {
      setEnviando(false);
    }
  };

  const handleEnviar = async (e) => {
    e.preventDefault();
    await ejecutarEnvio();
  };

  const handleForzarYConvocar = async () => {
    setForzarDias(true);
    await ejecutarEnvio(true);
  };

  // Extraer enlaces wa.me y errores de resultados
  const enlacesWa = [];
  const erroresEnvio = [];
  const itemsResultado =
    resultadoEnvio?.tipo === "citacion"
      ? (resultadoEnvio.data?.detalle || []).flatMap((det) =>
          (det.envios || []).map((env) => ({ ...env, nombre: det.nombre }))
        )
      : resultadoEnvio?.tipo === "libre"
      ? resultadoEnvio.data?.resultados || []
      : [];

  for (const env of itemsResultado) {
    if (env.canal === "WhatsApp" && env.wa_link) {
      enlacesWa.push({ nombre: env.nombre, link: env.wa_link, estado: env.estado, simulado: env.simulado });
    }
    if (!env.ok && env.error) {
      erroresEnvio.push(`${env.nombre} (${env.canal}): ${env.error}`);
    }
  }

  const hayErrorAuthMeta = erroresEnvio.some(
    (er) =>
      er.toLowerCase().includes("authentication error") ||
      er.toLowerCase().includes("token de whatsapp") ||
      er.toLowerCase().includes("código 190")
  );
  const metaTokenInvalido =
    configStatus && configStatus.whatsapp_meta_configurado && configStatus.whatsapp_meta_valido === false;

  const sinCelular = consejeros.filter((c) => c.estado === "Activo" && !c.celular);

  return (
    <LayoutAdmin
      title="Centro de Notificaciones y Citaciones (WhatsApp y Email)"
      subtitle="Envío automático vía WhatsApp Business API (Meta) y SMTP con respaldo wa.me y control de 5 días hábiles"
    >
      {/* Alerta especifica si el token de Meta API vencio */}
      {metaTokenInvalido && (
        <div className="mb-4 bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-amber-950 shadow-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold m-0">WhatsApp Meta API: Token vencido o inválido</p>
            <p className="m-0 mt-0.5 text-amber-900">
              {configStatus.whatsapp_meta_error ||
                "El token temporal de Meta dura 24 hs. Generá uno nuevo (o un token permanente de Usuario del Sistema) en Meta for Developers, actualizá WHATSAPP_ACCESS_TOKEN en .env y reiniciá el backend. Mientras tanto podés enviar usando los botones 'Abrir WhatsApp' (wa.me)."}
            </p>
          </div>
        </div>
      )}

      {/* Banner de estado de configuracion real */}
      {configStatus && (!configStatus.whatsapp_meta_configurado || !configStatus.smtp_configurado) && (
        <div className="mb-5 bg-white border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5 text-xs text-[#0a2558]">
            <Info className="w-4 h-4 text-[#154696] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold m-0">
                Estado de canales externos:{" "}
                {!configStatus.whatsapp_meta_configurado && "WhatsApp Meta API sin credenciales en .env (usando enlaces directos WhatsApp Web wa.me)"}{" "}
                {!configStatus.smtp_configurado && "· SMTP de correo sin configurar (modo registro local)"}
              </p>
              <p className="text-slate-600 m-0 mt-0.5">
                {sinCelular.length > 0
                  ? `Aviso: ${sinCelular.length} consejero(s) activo(s) no tienen número de celular cargado (${sinCelular.map((s) => s.nombreCompleto).join(", ")}). Agregalos en Consejeros para enviarles WhatsApp.`
                  : "Todos los consejeros activos tienen celular cargado."}
              </p>
            </div>
          </div>
          {sinCelular.length > 0 && (
            <Link
              to="/Consejero"
              className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#154696] border border-blue-200 text-xs font-semibold no-underline shrink-0"
            >
              Cargar celulares en Consejeros
            </Link>
          )}
        </div>
      )}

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
                onClick={() => {
                  setModo("citacion");
                  setError("");
                  setRequiereForzarError(false);
                }}
                className={`px-3 py-1 rounded-md font-semibold ${modo === "citacion" ? "bg-[#1d63dc] text-white" : "text-blue-200"}`}
              >
                Convocar Reunión
              </button>
              <button
                type="button"
                onClick={() => {
                  setModo("libre");
                  setError("");
                  setRequiereForzarError(false);
                }}
                className={`px-3 py-1 rounded-md font-semibold ${modo === "libre" ? "bg-[#1d63dc] text-white" : "text-blue-200"}`}
              >
                Mensaje Directo
              </button>
            </div>
          </div>

          <form onSubmit={handleEnviar} className="p-5 space-y-4">
            {modo === "citacion" ? (
              <div className="space-y-2.5 bg-blue-50/70 border border-blue-100 rounded-xl p-4">
                <label className="block text-xs font-semibold text-[#0a2558]">
                  <CalendarDays className="w-3.5 h-3.5 inline mr-1" />
                  Reunión a convocar (solo se citará a consejeros activos sin licencia)
                </label>
                <select
                  value={idReunion}
                  onChange={(e) => {
                    setIdReunion(e.target.value);
                    setError("");
                    setRequiereForzarError(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-sm outline-none"
                >
                  <option value="">Seleccioná una reunión...</option>
                  {reuniones.map((r) => (
                    <option key={r.ID_Reunion} value={r.ID_Reunion}>
                      #{r.ID_Reunion} — {r.tipo} ({r.subtipo || "Ordinaria"}) · {r.fecha} · {r.lugar}
                      {r.estado ? ` [${r.estado}]` : ""}
                    </option>
                  ))}
                </select>
                {esOrdinariaSinAnticipacion && !forzarDias && (
                  <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl p-3 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold m-0">
                        Anticipación insuficiente ({diasHabilesReunion} días hábiles; mínimo reglamentario: 5)
                      </p>
                      <p className="m-0 mt-0.5 text-amber-800">
                        {reunionSeleccionada?.estado === "Cerrada"
                          ? "Esta reunión figura como Cerrada y su fecha ya pasó. "
                          : diasHabilesReunion === 0
                          ? "La fecha de esta reunión ya pasó o es hoy. "
                          : ""}
                        Para poder convocarla igual, marcá la casilla de envío excepcional debajo o elegí/creá una reunión futura en{" "}
                        <Link to="/NuevaReunion" className="underline font-semibold text-amber-950">
                          Nueva Reunión
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                )}
                <label
                  className={`flex items-center gap-2 text-xs pt-1 cursor-pointer rounded-lg px-2.5 py-2 border transition-colors ${
                    esOrdinariaSinAnticipacion && !forzarDias
                      ? "bg-amber-50/80 border-amber-300 text-amber-950 font-semibold"
                      : "border-transparent text-slate-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={forzarDias}
                    onChange={(e) => {
                      setForzarDias(e.target.checked);
                      if (e.target.checked) {
                        setError("");
                        setRequiereForzarError(false);
                      }
                    }}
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
                        {c.celular ? c.celular : "Sin cel."}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Canales */}
            <div className="space-y-2">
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
              {canalWhatsapp && (
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={abrirWhatsappAuto}
                    onChange={(e) => setAbrirWhatsappAuto(e.target.checked)}
                  />
                  Al convocar/enviar, abrir también automáticamente el chat en WhatsApp Web (wa.me)
                </label>
              )}
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Asunto *</label>
                <CharCounter value={asunto} max={LIMITS.notifAsunto} />
              </div>
              <input
                maxLength={LIMITS.notifAsunto}
                value={asunto}
                onChange={(e) => {
                  setAsunto(e.target.value);
                  setFieldErrors((p) => ({ ...p, asunto: validateText(e.target.value, "Asunto", { required: true, min: 3, max: LIMITS.notifAsunto }) }));
                }}
                className={inputClass(fieldErrors.asunto)}
              />
              <FieldError message={fieldErrors.asunto} />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Mensaje institucional *</label>
                <CharCounter value={mensaje} max={LIMITS.notifMensaje} />
              </div>
              <textarea
                rows={4}
                maxLength={LIMITS.notifMensaje}
                value={mensaje}
                onChange={(e) => {
                  setMensaje(e.target.value);
                  setFieldErrors((p) => ({ ...p, mensaje: validateText(e.target.value, "Mensaje", { required: true, min: 5, max: LIMITS.notifMensaje }) }));
                }}
                className={inputClass(fieldErrors.mensaje)}
              />
              <FieldError message={fieldErrors.mensaje} />
            </div>

            {error && (
              <div
                ref={errorRef}
                className="bg-red-50 border border-red-300 text-red-900 rounded-xl p-3.5 text-xs font-medium space-y-2.5"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {requiereForzarError && (
                  <button
                    type="button"
                    disabled={enviando}
                    onClick={handleForzarYConvocar}
                    className="w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Permitir envío excepcional y convocar ahora
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {enviando ? "Procesando envíos..." : modo === "citacion" ? "Convocar y Notificar Consejeros" : "Enviar Notificación"}
            </button>
          </form>

          {/* Resultado + enlaces wa.me */}
          {resultadoEnvio && (
            <div ref={resultadoRef} className="mx-5 mb-5 p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0a2558]">
                <CheckCircle2 className="w-4 h-4 text-[#154696]" />
                {resultadoEnvio.data?.mensaje}
              </div>

              {erroresEnvio.length > 0 && (
                <div className="bg-white border border-amber-300 rounded-lg p-3 text-xs text-slate-700 space-y-1.5">
                  <p className="font-bold text-amber-900 m-0 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Observaciones:
                  </p>
                  {erroresEnvio.map((er, i) => (
                    <p key={i} className="m-0">• {er}</p>
                  ))}
                  {hayErrorAuthMeta && (
                    <div className="mt-2 pt-2 border-t border-amber-200 text-amber-950 bg-amber-50/70 rounded p-2">
                      <strong>¿Por qué pasa esto?</strong> El token temporal de Meta WhatsApp API (<code>WHATSAPP_ACCESS_TOKEN</code> en <code>.env</code>) venció (dura 24 hs). Renovalo en Meta for Developers y reiniciá el backend para envíos automáticos, o usá ya mismo los botones <strong>Enviar a ... / Abrir todos</strong> de abajo por WhatsApp Web.
                    </div>
                  )}
                </div>
              )}

              {enlacesWa.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0a2558] m-0">
                      Abrir y enviar por WhatsApp Web ahora:
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        enlacesWa.forEach((item, i) =>
                          setTimeout(() => window.open(item.link, "_blank", "noopener,noreferrer"), i * 700)
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#0a2558] text-white text-[11px] font-semibold"
                    >
                      Abrir todos ({enlacesWa.length})
                    </button>
                  </div>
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
                        Enviar a {item.nombre}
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
          <div className="divide-y divide-blue-50 max-h-[650px] overflow-y-auto">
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
                  {n.errorDetalle && (
                    <p className="text-[11px] font-semibold text-[#0a2558] m-0">
                      Motivo: {n.errorDetalle}
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <p className="text-[11px] text-slate-400 m-0">
                      {n.fechaEnvio || "-"} {n.proveedor ? `· ${n.proveedor}` : ""}
                    </p>
                    {n.wa_link && (
                      <a
                        href={n.wa_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#154696] text-white text-[11px] font-semibold no-underline"
                      >
                        <MessageSquare className="w-3 h-3" /> Abrir WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </LayoutAdmin>
  );
}
