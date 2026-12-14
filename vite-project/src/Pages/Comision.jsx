import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Scale, UserPlus, PlusCircle, FileCheck, CalendarDays, Eye } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, hasErrors, validateDate, validateText } from "../utils/validators";

export default function Comision() {
  const { puedeGestionar } = useAuth();
  const [comisiones, setComisiones] = useState([]);
  const [consejeros, setConsejeros] = useState([]);
  const [expedientes, setExpedientes] = useState([]);
  const [reunionesCom, setReunionesCom] = useState([]);
  const [selectedCom, setSelectedCom] = useState("");
  const [reuComForm, setReuComForm] = useState({ fecha: "", horaProgramada: "17:00", lugar: "Sala de Comisiones UTN-FRT" });
  const [reuComErrors, setReuComErrors] = useState({});
  const [nuevaCom, setNuevaCom] = useState({ nombre: "", descripcion: "" });
  const [comErrors, setComErrors] = useState({});
  const [miembroForm, setMiembroForm] = useState({ ID_Consejero: "", esOyente: false });
  const [miembroError, setMiembroError] = useState("");
  const [dictForm, setDictForm] = useState({ ID_Expediente: "", resultado: "Favorable", descripcion: "" });
  const [dictErrors, setDictErrors] = useState({});
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const [rC, rCons, rExp] = await Promise.all([
        api.get("/comisiones"),
        puedeGestionar ? api.get("/consejeros") : Promise.resolve({ data: [] }),
        api.get("/expedientes"),
      ]);
      setComisiones(rC.data || []);
      setConsejeros(rCons.data || []);
      setExpedientes(rExp.data || []);
      if (!selectedCom && rC.data?.length) {
        setSelectedCom(String(rC.data[0].ID_Comision));
      }
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  useEffect(() => {
    if (!selectedCom) {
      setReunionesCom([]);
      return;
    }
    api
      .get("/reuniones", { params: { tipo: "Comision", ID_Comision: selectedCom } })
      .then((res) => setReunionesCom(res.data || []))
      .catch(() => setReunionesCom([]));
  }, [selectedCom]);

  const crearReunionComision = async (e) => {
    e.preventDefault();
    const errs = {
      fecha: validateDate(reuComForm.fecha, "Fecha", { required: true }),
      lugar: validateText(reuComForm.lugar, "Lugar", { required: true, min: 3, max: LIMITS.reunionLugar }),
    };
    setReuComErrors(errs);
    if (hasErrors(errs)) return;
    try {
      await api.post("/reuniones", {
        tipo: "Comision",
        subtipo: "Ordinaria",
        ID_Comision: Number(selectedCom),
        fecha: reuComForm.fecha,
        horaProgramada: reuComForm.horaProgramada || null,
        lugar: reuComForm.lugar.trim(),
      });
      setReuComForm({ fecha: "", horaProgramada: "17:00", lugar: "Sala de Comisiones UTN-FRT" });
      setReuComErrors({});
      setMensaje("Reunión de comisión programada correctamente (RF-COM-01).");
      const res = await api.get("/reuniones", { params: { tipo: "Comision", ID_Comision: selectedCom } });
      setReunionesCom(res.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const crearComision = async (e) => {
    e.preventDefault();
    const errs = {
      nombre: validateText(nuevaCom.nombre, "Nombre de la comisión", { required: true, min: 3, max: LIMITS.comisionNombre }),
      descripcion: validateText(nuevaCom.descripcion, "Descripción", { max: LIMITS.comisionDescripcion }),
    };
    setComErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.post("/comisiones", {
        nombre: nuevaCom.nombre.trim(),
        descripcion: nuevaCom.descripcion.trim(),
      });
      setNuevaCom({ nombre: "", descripcion: "" });
      setComErrors({});
      setMensaje("Comisión creada correctamente.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const agregarParticipante = async (e) => {
    e.preventDefault();
    if (!selectedCom || !miembroForm.ID_Consejero) {
      setMiembroError("Debe seleccionar un consejero.");
      return;
    }
    setMiembroError("");
    try {
      await api.post("/comision-consejeros", {
        ID_Comision: Number(selectedCom),
        ID_Consejero: Number(miembroForm.ID_Consejero),
        esOyente: miembroForm.esOyente,
        presente: true,
      });
      setMensaje("Participante / oyente agregado a la comisión.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const emitirDictamen = async (e) => {
    e.preventDefault();
    const errs = {
      ID_Expediente: !dictForm.ID_Expediente ? "Debe seleccionar un expediente." : "",
      descripcion: validateText(dictForm.descripcion, "Fundamentación del dictamen", {
        required: true,
        min: 5,
        max: LIMITS.dictamenDescripcion,
      }),
    };
    setDictErrors(errs);
    if (hasErrors(errs)) return;

    try {
      const res = await api.post("/dictamenes", {
        ID_Expediente: Number(dictForm.ID_Expediente),
        resultado: dictForm.resultado,
        descripcion: dictForm.descripcion.trim(),
      });
      setDictForm({ ID_Expediente: "", resultado: "Favorable", descripcion: "" });
      setDictErrors({});
      setMensaje(
        res.data?.ID_Tema
          ? `Dictamen emitido. Expediente pasó a 'Con Despacho' y se generó Tema #${res.data.ID_Tema} para el ODD.`
          : "Dictamen emitido correctamente."
      );
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const comActual = comisiones.find((c) => String(c.ID_Comision) === String(selectedCom));

  return (
    <LayoutAdmin
      title="Comisiones, Miembros, Oyentes y Dictámenes"
      subtitle="Gestión de comisiones internas, participantes/oyentes y emisión de dictámenes hacia el Orden del Día"
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-blue-100 p-4 flex flex-wrap gap-2 items-center">
            <span className="text-xs font-bold text-[#0a2558]">Comisión activa:</span>
            {comisiones.map((c) => (
              <button
                key={c.ID_Comision}
                onClick={() => setSelectedCom(String(c.ID_Comision))}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  String(c.ID_Comision) === String(selectedCom)
                    ? "bg-[#154696] text-white"
                    : "bg-blue-50 text-[#0a2558] hover:bg-blue-100"
                }`}
              >
                {c.nombre}
              </button>
            ))}
          </div>

          {comActual && (
            <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
              <div className="px-5 py-3.5 bg-[#0a2558] text-white flex items-center justify-between">
                <span className="text-sm font-bold flex items-center gap-2">
                  <Scale className="w-4 h-4 text-sky-300" /> {comActual.nombre}
                </span>
                <span className="text-xs text-sky-200">{comActual.descripcion}</span>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <h3 className="text-xs font-bold uppercase text-[#154696] mb-2">
                    Integrantes y Oyentes ({comActual.miembros?.length || 0})
                  </h3>
                  <div className="space-y-2">
                    {(comActual.miembros || []).length === 0 ? (
                      <p className="text-xs text-slate-500">Sin integrantes asignados.</p>
                    ) : (
                      comActual.miembros.map((m) => (
                        <div key={m.ID_ComisionConsejero} className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#0a2558]">{m.nombre} {m.apellido}</span>
                          <span className="px-2 py-0.5 rounded bg-white text-[#154696] border border-blue-100">
                            {m.esOyente ? "Oyente" : "Titular"}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase text-[#154696] mb-2">
                    Expedientes en Comisión ({comActual.expedientes?.length || 0})
                  </h3>
                  <div className="space-y-2">
                    {(comActual.expedientes || []).length === 0 ? (
                      <p className="text-xs text-slate-500">Sin expedientes asignados.</p>
                    ) : (
                      comActual.expedientes.map((ex) => (
                        <div key={ex.ID_Expediente} className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 text-xs">
                          <p className="font-bold text-[#0a2558] m-0">
                            {ex.numeroExpediente || `#${ex.ID_Expediente}`} · {ex.estado}
                          </p>
                          <p className="text-slate-600 m-0 mt-0.5">{ex.descripcion}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Reuniones y asistencia propias de esta comisión (RF-COM-01 / RF-COM-02) */}
              <div className="px-5 pb-5 border-t border-blue-50 pt-4 space-y-3">
                <h3 className="text-xs font-bold uppercase text-[#154696] flex items-center gap-1.5 m-0">
                  <CalendarDays className="w-4 h-4" /> Reuniones y Asistencia de esta Comisión ({reunionesCom.length})
                </h3>
                {reunionesCom.length === 0 ? (
                  <p className="text-xs text-slate-500 m-0">Sin reuniones de comisión registradas.</p>
                ) : (
                  <div className="space-y-1.5">
                    {reunionesCom.map((rc) => (
                      <div key={rc.ID_Reunion} className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-bold text-[#0a2558]">
                            {rc.fecha}{rc.horaProgramada ? ` · ${rc.horaProgramada} hs` : ""}
                          </span>
                          <span className="text-slate-600"> — {rc.lugar} ({rc.estado})</span>
                        </div>
                        <Link
                          to={`/VerReunion/${rc.ID_Reunion}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#154696] text-white text-[11px] font-semibold no-underline shrink-0"
                        >
                          <Eye className="w-3 h-3" /> Asistencia / Ver
                        </Link>
                      </div>
                    ))}
                  </div>
                )}

                {puedeGestionar && (
                  <form onSubmit={crearReunionComision} noValidate className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-blue-50">
                    <div>
                      <input
                        type="date"
                        value={reuComForm.fecha}
                        onChange={(e) => setReuComForm({ ...reuComForm, fecha: e.target.value })}
                        className={inputClass(reuComErrors.fecha)}
                      />
                      <FieldError message={reuComErrors.fecha} />
                    </div>
                    <div>
                      <input
                        type="time"
                        value={reuComForm.horaProgramada}
                        onChange={(e) => setReuComForm({ ...reuComForm, horaProgramada: e.target.value })}
                        className={inputClass(reuComErrors.horaProgramada)}
                      />
                    </div>
                    <div>
                      <input
                        maxLength={LIMITS.reunionLugar}
                        placeholder="Lugar *"
                        value={reuComForm.lugar}
                        onChange={(e) => setReuComForm({ ...reuComForm, lugar: e.target.value })}
                        className={inputClass(reuComErrors.lugar)}
                      />
                      <FieldError message={reuComErrors.lugar} />
                    </div>
                    <button type="submit" className="px-3 py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold h-fit">
                      + Programar Reunión
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {puedeGestionar && (
          <div className="lg:col-span-5 space-y-5">
            {/* Emitir Dictamen */}
            <form onSubmit={emitirDictamen} noValidate className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <FileCheck className="w-4 h-4 text-[#154696]" /> Emitir Dictamen de Comisión
              </h3>
              <div>
                <select
                  value={dictForm.ID_Expediente}
                  onChange={(e) => {
                    setDictForm({ ...dictForm, ID_Expediente: e.target.value });
                    setDictErrors((p) => ({ ...p, ID_Expediente: !e.target.value ? "Debe seleccionar un expediente." : "" }));
                  }}
                  className={inputClass(dictErrors.ID_Expediente, "bg-white")}
                >
                  <option value="">Seleccionar expediente *</option>
                  {expedientes.map((ex) => (
                    <option key={ex.ID_Expediente} value={ex.ID_Expediente}>
                      {ex.numeroExpediente || `#${ex.ID_Expediente}`} — {ex.descripcion?.slice(0, 45)} ({ex.estado})
                    </option>
                  ))}
                </select>
                <FieldError message={dictErrors.ID_Expediente} />
              </div>
              <select
                value={dictForm.resultado}
                onChange={(e) => setDictForm({ ...dictForm, resultado: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Favorable">Favorable (Pasa a Con Despacho + ODD)</option>
                <option value="Desfavorable">Desfavorable (Rechazado)</option>
              </select>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Fundamentación *</label>
                  <CharCounter value={dictForm.descripcion} max={LIMITS.dictamenDescripcion} />
                </div>
                <textarea
                  rows={3}
                  maxLength={LIMITS.dictamenDescripcion}
                  placeholder="Fundamentación del dictamen (5 a 255 caracteres)..."
                  value={dictForm.descripcion}
                  onChange={(e) => {
                    setDictForm({ ...dictForm, descripcion: e.target.value });
                    setDictErrors((p) => ({
                      ...p,
                      descripcion: validateText(e.target.value, "Fundamentación", { required: true, min: 5, max: LIMITS.dictamenDescripcion }),
                    }));
                  }}
                  className={inputClass(dictErrors.descripcion)}
                />
                <FieldError message={dictErrors.descripcion} />
              </div>
              <button type="submit" className="w-full py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">
                Emitir Dictamen
              </button>
            </form>

            {/* Agregar integrante / oyente */}
            <form onSubmit={agregarParticipante} noValidate className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <UserPlus className="w-4 h-4 text-[#154696]" /> Agregar Integrante / Oyente
              </h3>
              <div>
                <select
                  value={miembroForm.ID_Consejero}
                  onChange={(e) => {
                    setMiembroForm({ ...miembroForm, ID_Consejero: e.target.value });
                    setMiembroError(!e.target.value ? "Debe seleccionar un consejero." : "");
                  }}
                  className={inputClass(miembroError, "bg-white")}
                >
                  <option value="">Seleccionar consejero *</option>
                  {consejeros.map((c) => (
                    <option key={c.ID_Consejero} value={c.ID_Consejero}>
                      {c.nombreCompleto} ({c.claustro})
                    </option>
                  ))}
                </select>
                <FieldError message={miembroError} />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={miembroForm.esOyente}
                  onChange={(e) => setMiembroForm({ ...miembroForm, esOyente: e.target.checked })}
                />
                Participa en calidad de Oyente (RF-COM-04: con voz, sin voto)
              </label>
              <button type="submit" className="w-full py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">
                Agregar a Comisión Seleccionada
              </button>
            </form>

            {/* Nueva Comision */}
            <form onSubmit={crearComision} noValidate className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <PlusCircle className="w-4 h-4 text-[#154696]" /> Crear Comisión
              </h3>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Nombre *</label>
                  <CharCounter value={nuevaCom.nombre} max={LIMITS.comisionNombre} />
                </div>
                <input
                  maxLength={LIMITS.comisionNombre}
                  placeholder="Nombre de la comisión"
                  value={nuevaCom.nombre}
                  onChange={(e) => {
                    setNuevaCom({ ...nuevaCom, nombre: e.target.value });
                    setComErrors((p) => ({ ...p, nombre: validateText(e.target.value, "Nombre", { required: true, min: 3, max: LIMITS.comisionNombre }) }));
                  }}
                  className={inputClass(comErrors.nombre)}
                />
                <FieldError message={comErrors.nombre} />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Descripción</label>
                  <CharCounter value={nuevaCom.descripcion} max={LIMITS.comisionDescripcion} />
                </div>
                <input
                  maxLength={LIMITS.comisionDescripcion}
                  placeholder="Descripción"
                  value={nuevaCom.descripcion}
                  onChange={(e) => {
                    setNuevaCom({ ...nuevaCom, descripcion: e.target.value });
                    setComErrors((p) => ({ ...p, descripcion: validateText(e.target.value, "Descripción", { max: LIMITS.comisionDescripcion }) }));
                  }}
                  className={inputClass(comErrors.descripcion)}
                />
                <FieldError message={comErrors.descripcion} />
              </div>
              <button type="submit" className="w-full py-2 rounded-xl border border-[#154696] text-[#154696] hover:bg-blue-50 text-xs font-semibold">
                Crear Comisión
              </button>
            </form>
          </div>
        )}
      </div>
    </LayoutAdmin>
  );
}
