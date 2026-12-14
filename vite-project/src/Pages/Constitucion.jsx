import { useEffect, useState } from "react";
import { ShieldCheck, FileDown, PlusCircle, CheckCircle2 } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  LIMITS,
  hasErrors,
  validateDate,
  validateDateRange,
  validateInteger,
  validateText,
} from "../utils/validators";

export default function Constitucion() {
  const { puedeGestionar, esAdmin } = useAuth();
  const [constituciones, setConstituciones] = useState([]);
  const [proclamaciones, setProclamaciones] = useState([]);
  const [candidatos, setCandidatos] = useState([]);
  const [miembrosSel, setMiembrosSel] = useState([]);
  const [confirmarCierre, setConfirmarCierre] = useState(false);
  const [formConst, setFormConst] = useState({ fechaInicio: "", fechaFin: "", descripcion: "" });
  const [constErrors, setConstErrors] = useState({});
  const [formProc, setFormProc] = useState({ ID_Constitucion: "", numeroActa: "", fecha: "", informe: "", aprobado: true });
  const [procErrors, setProcErrors] = useState({});
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const [rC, rP, rCand] = await Promise.all([
        api.get("/constituciones"),
        api.get("/actas-proclamacion"),
        esAdmin
          ? api.get("/usuarios").catch(() => ({ data: [] }))
          : puedeGestionar
          ? api.get("/consejeros").catch(() => ({ data: [] }))
          : Promise.resolve({ data: [] }),
      ]);
      setConstituciones(rC.data || []);
      setProclamaciones(rP.data || []);
      setCandidatos(rCand.data || []);
      if (rC.data?.length && !formProc.ID_Constitucion) {
        setFormProc((p) => ({ ...p, ID_Constitucion: String(rC.data[0].ID_Constitucion) }));
      }
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const existeActiva = constituciones.some((c) => c.estado === "Activa");

  const toggleMiembro = (uid) => {
    setMiembrosSel((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  };

  const conteoSel = miembrosSel.reduce(
    (acc, uid) => {
      const u = candidatos.find((x) => Number(x.ID_Usuario) === Number(uid));
      if (!u) return acc;
      acc.total += 1;
      if ((u.rol || "").toLowerCase() === "director") acc.director += 1;
      else if ((u.claustro || "").toLowerCase() === "docente") acc.docente += 1;
      else if ((u.claustro || "").toLowerCase() === "estudiante") acc.estudiante += 1;
      else if ((u.claustro || "").toLowerCase() === "graduado") acc.graduado += 1;
      return acc;
    },
    { total: 0, director: 0, docente: 0, estudiante: 0, graduado: 0 }
  );

  const crearConstitucion = async (e) => {
    e.preventDefault();
    const errs = {
      descripcion: validateText(formConst.descripcion, "Descripción", { required: true, min: 3, max: LIMITS.constitucionDescripcion }),
      fechaInicio: validateDate(formConst.fechaInicio, "Fecha de inicio", { required: true }),
      fechaFin:
        validateDate(formConst.fechaFin, "Fecha de fin", { required: false }) ||
        validateDateRange(formConst.fechaInicio, formConst.fechaFin),
      confirmarCierre: existeActiva && !confirmarCierre ? "Debe confirmar el cierre de la constitución activa anterior (CU-12)." : "",
    };
    setConstErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.post("/constituciones", {
        ...formConst,
        descripcion: formConst.descripcion.trim(),
        fechaFin: formConst.fechaFin || null,
        usuarioIds: miembrosSel,
      });
      setFormConst({ fechaInicio: "", fechaFin: "", descripcion: "" });
      setMiembrosSel([]);
      setConfirmarCierre(false);
      setConstErrors({});
      setMensaje("Constitución registrada correctamente.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const crearProclamacion = async (e) => {
    e.preventDefault();
    const errs = {
      ID_Constitucion: !formProc.ID_Constitucion ? "Seleccione una constitución." : "",
      numeroActa: validateInteger(formProc.numeroActa, "Número de acta", { required: true, min: 1, max: 99999999 }),
      fecha: validateDate(formProc.fecha, "Fecha", { required: true }),
      informe: validateText(formProc.informe, "Informe / nómina", { max: LIMITS.proclamacionInforme }),
    };
    setProcErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.post("/actas-proclamacion", {
        ...formProc,
        ID_Constitucion: Number(formProc.ID_Constitucion),
        numeroActa: Number(formProc.numeroActa),
        informe: formProc.informe.trim(),
      });
      setFormProc((p) => ({ ...p, numeroActa: "", fecha: "", informe: "" }));
      setProcErrors({});
      setMensaje("Acta de proclamación registrada.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Constitución del Consejo y Actas de Proclamación"
      subtitle="Control reglamentario de 11 miembros titulares: 1 Director, 5 Docentes, 3 Estudiantes y 2 Graduados (RF-CONS-05/06)"
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          {constituciones.map((c) => {
            const val = c.validacion_composicion || {};
            const act = val.actual || {};
            return (
              <div key={c.ID_Constitucion} className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
                <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between">
                  <span className="font-bold text-sm flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-sky-300" />
                    Constitución #{c.ID_Constitucion}: {c.descripcion}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1d63dc]">
                    {c.estado}
                  </span>
                </div>
                <div className="p-5 space-y-3 text-sm">
                  <p className="text-xs text-slate-500 m-0">
                    Período: {String(c.fechaInicio)} → {c.fechaFin ? String(c.fechaFin) : "Vigente"}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-lg font-extrabold text-[#0a2558] m-0">{act.total_titulares ?? 0}/11</p>
                      <p className="text-[11px] text-slate-500 m-0">Titulares</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-lg font-extrabold text-[#154696] m-0">{act.director ?? 0}/1</p>
                      <p className="text-[11px] text-slate-500 m-0">Director</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-lg font-extrabold text-[#154696] m-0">{act.docente ?? 0}/5</p>
                      <p className="text-[11px] text-slate-500 m-0">Docentes</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-lg font-extrabold text-[#154696] m-0">{act.estudiante ?? 0}/3</p>
                      <p className="text-[11px] text-slate-500 m-0">Estudiantes</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                      <p className="text-lg font-extrabold text-[#154696] m-0">{act.graduado ?? 0}/2</p>
                      <p className="text-[11px] text-slate-500 m-0">Graduados</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#154696]">
                    <CheckCircle2 className="w-4 h-4" />
                    {val.completa ? "Composición reglamentaria completa (11 titulares)" : "Composición en proceso de integración"}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-[#154696] text-white">
              <h2 className="text-sm font-bold m-0">Actas de Proclamación ({proclamaciones.length})</h2>
            </div>
            <div className="divide-y divide-blue-50">
              {proclamaciones.length === 0 ? (
                <p className="p-5 text-sm text-slate-500 m-0">No hay actas de proclamación cargadas.</p>
              ) : (
                proclamaciones.map((ap) => (
                  <div key={ap.ID_ActaProclamacion} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-[#0a2558] m-0">
                        Acta N° {ap.numeroActa} · {String(ap.fecha)}
                      </p>
                      <p className="text-xs text-slate-500 m-0">{ap.informe || ap.constitucion_descripcion}</p>
                    </div>
                    <button
                      onClick={() => descargarArchivo(`/actas-proclamacion/${ap.ID_ActaProclamacion}/pdf`, `ActaProclamacion_${ap.numeroActa}.pdf`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#154696] text-xs font-semibold"
                    >
                      <FileDown className="w-3.5 h-3.5" /> PDF
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {puedeGestionar && (
          <div className="lg:col-span-5 space-y-5">
            <form onSubmit={crearConstitucion} noValidate className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <PlusCircle className="w-4 h-4 text-[#154696]" /> Nueva Constitución del Consejo
              </h3>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Descripción *</label>
                  <CharCounter value={formConst.descripcion} max={LIMITS.constitucionDescripcion} />
                </div>
                <input
                  maxLength={LIMITS.constitucionDescripcion}
                  placeholder="Descripción (ej. Período 2026-2028)"
                  value={formConst.descripcion}
                  onChange={(e) => {
                    setFormConst({ ...formConst, descripcion: e.target.value });
                    setConstErrors((p) => ({ ...p, descripcion: validateText(e.target.value, "Descripción", { required: true, min: 3, max: LIMITS.constitucionDescripcion }) }));
                  }}
                  className={inputClass(constErrors.descripcion)}
                />
                <FieldError message={constErrors.descripcion} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Inicio *</label>
                  <input type="date" value={formConst.fechaInicio} onChange={(e) => setFormConst({ ...formConst, fechaInicio: e.target.value })} className={inputClass(constErrors.fechaInicio)} />
                  <FieldError message={constErrors.fechaInicio} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fin</label>
                  <input type="date" value={formConst.fechaFin} onChange={(e) => setFormConst({ ...formConst, fechaFin: e.target.value })} className={inputClass(constErrors.fechaFin)} />
                  <FieldError message={constErrors.fechaFin} />
                </div>
              </div>

              {/* Selector interactivo de los 11 miembros titulares (CU-12) */}
              <div className="border border-blue-100 rounded-xl p-3 bg-blue-50/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0a2558]">Integración reglamentaria (CU-12)</span>
                  <span className="text-[11px] font-semibold text-[#154696]">{conteoSel.total}/11 sel.</span>
                </div>
                <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-semibold">
                  <span className={`py-1 rounded ${conteoSel.director === 1 ? "bg-emerald-100 text-emerald-800" : "bg-white text-slate-600"}`}>Dir {conteoSel.director}/1</span>
                  <span className={`py-1 rounded ${conteoSel.docente === 5 ? "bg-emerald-100 text-emerald-800" : "bg-white text-slate-600"}`}>Doc {conteoSel.docente}/5</span>
                  <span className={`py-1 rounded ${conteoSel.estudiante === 3 ? "bg-emerald-100 text-emerald-800" : "bg-white text-slate-600"}`}>Est {conteoSel.estudiante}/3</span>
                  <span className={`py-1 rounded ${conteoSel.graduado === 2 ? "bg-emerald-100 text-emerald-800" : "bg-white text-slate-600"}`}>Grad {conteoSel.graduado}/2</span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                  {candidatos.map((u) => (
                    <label key={u.ID_Usuario} className="flex items-center justify-between gap-2 text-xs bg-white px-2 py-1 rounded border border-blue-100 cursor-pointer">
                      <span className="flex items-center gap-1.5 truncate">
                        <input
                          type="checkbox"
                          checked={miembrosSel.includes(u.ID_Usuario)}
                          onChange={() => toggleMiembro(u.ID_Usuario)}
                        />
                        <span className="truncate font-medium text-[#0a2558]">{u.nombre} {u.apellido}</span>
                      </span>
                      <span className="text-[10px] text-slate-500 shrink-0">{u.rol === "director" ? "Director" : u.claustro}</span>
                    </label>
                  ))}
                </div>
              </div>

              {existeActiva && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                  <label className="flex items-start gap-2 text-xs text-amber-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={confirmarCierre}
                      onChange={(e) => {
                        setConfirmarCierre(e.target.checked);
                        setConstErrors((p) => ({ ...p, confirmarCierre: "" }));
                      }}
                      className="mt-0.5"
                    />
                    <span>Confirmo que crear esta nueva constitución finalizará automáticamente la constitución activa anterior (CU-12). *</span>
                  </label>
                  <FieldError message={constErrors.confirmarCierre} />
                </div>
              )}

              <button type="submit" className="w-full py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">Crear Constitución</button>
            </form>

            <form onSubmit={crearProclamacion} noValidate className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <PlusCircle className="w-4 h-4 text-[#154696]" /> Registrar Acta de Proclamación
              </h3>
              <div>
                <select value={formProc.ID_Constitucion} onChange={(e) => setFormProc({ ...formProc, ID_Constitucion: e.target.value })} className={inputClass(procErrors.ID_Constitucion, "bg-white")}>
                  <option value="">Seleccionar constitución *</option>
                  {constituciones.map((c) => (
                    <option key={c.ID_Constitucion} value={c.ID_Constitucion}>#{c.ID_Constitucion} - {c.descripcion}</option>
                  ))}
                </select>
                <FieldError message={procErrors.ID_Constitucion} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <input
                    type="number"
                    min={1}
                    max={99999999}
                    placeholder="N° Acta *"
                    value={formProc.numeroActa}
                    onChange={(e) => {
                      setFormProc({ ...formProc, numeroActa: e.target.value });
                      setProcErrors((p) => ({ ...p, numeroActa: validateInteger(e.target.value, "Número de acta", { required: true, min: 1, max: 99999999 }) }));
                    }}
                    className={inputClass(procErrors.numeroActa)}
                  />
                  <FieldError message={procErrors.numeroActa} />
                </div>
                <div>
                  <input type="date" value={formProc.fecha} onChange={(e) => setFormProc({ ...formProc, fecha: e.target.value })} className={inputClass(procErrors.fecha)} />
                  <FieldError message={procErrors.fecha} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Informe / nómina</label>
                  <CharCounter value={formProc.informe} max={LIMITS.proclamacionInforme} />
                </div>
                <textarea rows={3} maxLength={LIMITS.proclamacionInforme} placeholder="Informe / nómina proclamada" value={formProc.informe} onChange={(e) => setFormProc({ ...formProc, informe: e.target.value })} className={inputClass(procErrors.informe)} />
                <FieldError message={procErrors.informe} />
              </div>
              <button type="submit" className="w-full py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">Registrar Proclamación</button>
            </form>
          </div>
        )}
      </div>
    </LayoutAdmin>
  );
}
