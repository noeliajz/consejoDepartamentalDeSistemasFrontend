import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Play, Lock, ListPlus, Bell, CheckSquare, UserCheck, UserX, ExternalLink, FileDown } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function VerReunion() {
  const { id } = useParams();
  const { puedeGestionar } = useAuth();
  const [reunion, setReunion] = useState(null);
  const [consejeros, setConsejeros] = useState([]);
  const [comparativa, setComparativa] = useState(null);
  const [waLinks, setWaLinks] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const [rReu, rCons, rComp] = await Promise.all([
        api.get(`/reuniones/${id}`),
        puedeGestionar ? api.get("/consejeros") : Promise.resolve({ data: [] }),
        api.get(`/reuniones/${id}/comparativa`),
      ]);
      setReunion(rReu.data);
      setConsejeros(rCons.data || []);
      setComparativa(rComp.data);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, [id]);

  const registrarAsistencia = async (idConsejero, estado) => {
    try {
      const res = await api.post("/asistencias", {
        ID_Reunion: Number(id),
        ID_Consejero: idConsejero,
        estado,
      });
      const ev = res.data?.evaluacion_faltas;
      if (ev?.baja_automatica) {
        setMensaje(
          `ATENCIÓN: ${ev.nombre} alcanzó el límite (${ev.faltasConsecutivas} consec. / ${ev.faltasAlternadas} alt.) y pasó a Baja. ${
            ev.suplente_activado ? `Suplente habilitado: ${ev.suplente_activado.nombre}.` : ""
          }`
        );
      } else {
        setMensaje(res.data?.justificadaPorLicencia ? "Ausencia justificada por licencia vigente." : "Asistencia registrada.");
      }
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const armarODD = async () => {
    try {
      const res = await api.post(`/reuniones/${id}/orden-dia`);
      setMensaje(res.data?.mensaje);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const convocar = async () => {
    try {
      const res = await api.post("/citaciones/convocar", {
        ID_Reunion: Number(id),
        canales: ["whatsapp", "email"],
        forzar: true,
      });
      setMensaje(res.data?.mensaje);
      const links = [];
      for (const d of res.data?.detalle || []) {
        for (const e of d.envios || []) {
          if (e.canal === "WhatsApp" && e.wa_link) links.push({ nombre: d.nombre, link: e.wa_link });
        }
      }
      setWaLinks(links);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const iniciarSesion = async () => {
    try {
      await api.post(`/reuniones/${id}/iniciar`, {});
      setMensaje("Sesión iniciada formalmente.");
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const cerrarSesion = async () => {
    if (!window.confirm("¿Cerrar formalmente la sesión? Se congelarán votaciones, se evaluarán bajas y se generará el Acta Borrador.")) return;
    try {
      const res = await api.post(`/reuniones/${id}/cerrar`, {});
      setMensaje(`${res.data?.mensaje} (Acta ID #${res.data?.ID_Acta})`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  if (!reunion) return <LayoutAdmin title="Sesión del Consejo"><p className="text-sm">{mensaje || "Cargando..."}</p></LayoutAdmin>;

  const cerrada = reunion.estado === "Cerrada";
  const mapaAsist = {};
  for (const a of reunion.asistencias || []) mapaAsist[a.ID_Consejero] = a.estado;

  return (
    <LayoutAdmin
      title={`Sesión #${reunion.ID_Reunion} — ${reunion.tipo} (${reunion.subtipo || "Ordinaria"})`}
      subtitle={`Fecha: ${reunion.fecha}${reunion.horaProgramada ? ` · Hora: ${reunion.horaProgramada} hs` : ""} · Lugar: ${reunion.lugar} · Estado: ${reunion.estado} · Quórum: ${reunion.quorumPresente ?? 0}/${reunion.quorumRequerido ?? 0}`}
      actions={
        <>
          <button
            onClick={() => descargarArchivo(`/reuniones/${id}/orden-dia/pdf`, `OrdenDelDia_Reunion_${id}.pdf`)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#154696] border border-blue-200 text-xs font-semibold"
            title="Exportar Orden del Día a PDF (CU-05)"
          >
            <FileDown className="w-3.5 h-3.5" /> ODD PDF
          </button>
          {puedeGestionar && !cerrada && (
            <>
              <button onClick={armarODD} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 text-[#0a2558] border border-blue-200 text-xs font-semibold">
                <ListPlus className="w-3.5 h-3.5" /> Armar ODD
              </button>
              <button onClick={convocar} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold">
                <Bell className="w-3.5 h-3.5" /> Citar WhatsApp/Email
              </button>
              {reunion.estado !== "En Curso" && (
                <button onClick={iniciarSesion} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">
                  <Play className="w-3.5 h-3.5" /> Iniciar Sesión
                </button>
              )}
              <button onClick={cerrarSesion} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">
                <Lock className="w-3.5 h-3.5" /> Cerrar Sesión
              </button>
            </>
          )}
        </>
      }
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      {waLinks.length > 0 && (
        <div className="mb-5 p-4 bg-white rounded-2xl border border-blue-200 flex flex-wrap gap-2 items-center">
          <span className="text-xs font-bold text-[#0a2558]">Enlaces directos WhatsApp:</span>
          {waLinks.map((w, i) => (
            <a key={i} href={w.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#154696] text-white text-xs no-underline">
              {w.nombre} <ExternalLink className="w-3 h-3" />
            </a>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Orden del Dia */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between">
            <h2 className="text-sm font-bold m-0">Orden del Día ({reunion.temas?.length || 0} temas)</h2>
            <Link to="/Votacion" className="text-xs text-sky-200 hover:text-white flex items-center gap-1 no-underline">
              <CheckSquare className="w-3.5 h-3.5" /> Ir a Votar
            </Link>
          </div>
          <div className="divide-y divide-blue-50">
            {(reunion.temas || []).length === 0 ? (
              <p className="p-5 text-sm text-slate-500 m-0">Sin temas en el temario. Usá "Armar ODD" para incorporar expedientes Con Despacho.</p>
            ) : (
              reunion.temas.map((t) => (
                <div key={t.ID_Tema} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0a2558] m-0">
                      {t.orden}. {t.descripcion}
                    </p>
                    <p className="text-xs text-slate-500 m-0 capitalize">
                      Categoría: {t.categoria} · Despacho: {t.despacho} {t.resultadoVotacion ? `· Resultado: ${t.resultadoVotacion}` : ""}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-[#154696]">
                    {t.estado}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Toma de asistencia + Comparativa */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-[#154696] text-white flex items-center justify-between">
              <h2 className="text-sm font-bold m-0">Asistencia de Consejeros</h2>
              <span className="text-xs text-sky-200">
                Presentes: {reunion.quorumPresente ?? 0} / Req: {reunion.quorumRequerido ?? 0}
              </span>
            </div>
            <div className="divide-y divide-blue-50 max-h-96 overflow-y-auto">
              {puedeGestionar ? (
                consejeros
                  .filter((c) => c.estado !== "Baja")
                  .map((c) => {
                    const est = mapaAsist[c.ID_Consejero];
                    return (
                      <div key={c.ID_Consejero} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-semibold text-[#0a2558] m-0">{c.nombreCompleto}</p>
                          <p className="text-slate-500 m-0 capitalize">{c.claustro} · {c.estado}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {est && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#0a2558] font-semibold capitalize">
                              {est}
                            </span>
                          )}
                          {!cerrada && (
                            <>
                              <button
                                onClick={() => registrarAsistencia(c.ID_Consejero, "presente")}
                                className="p-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-[#0a2558]"
                                title="Marcar Presente"
                              >
                                <UserCheck className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => registrarAsistencia(c.ID_Consejero, "ausente")}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                                title="Marcar Ausente"
                              >
                                <UserX className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
              ) : (reunion.asistencias || []).length === 0 ? (
                <p className="p-4 text-xs text-slate-500 m-0">Aún no se registró asistencia para esta sesión.</p>
              ) : (
                reunion.asistencias.map((a) => (
                  <div key={a.ID_Asistencia || a.ID_Consejero} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-[#0a2558] m-0">
                        {a.nombre} {a.apellido}
                      </p>
                      <p className="text-slate-500 m-0 capitalize">{a.claustro || "Consejero"}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#0a2558] font-semibold capitalize">
                      {a.estado}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {comparativa && (
            <div className="bg-white rounded-2xl border border-blue-100 p-4 text-xs">
              <p className="font-bold text-[#0a2558] m-0 mb-1">Comparativa Convocados vs Presentes (RF-REU-07)</p>
              <p className="text-slate-600 m-0">
                Convocados: <strong>{comparativa.total_convocados}</strong> · Presentes:{" "}
                <strong>{comparativa.total_presentes}</strong> · Ausentes: <strong>{comparativa.total_ausentes}</strong>
              </p>
            </div>
          )}
        </div>
      </div>
    </LayoutAdmin>
  );
}
