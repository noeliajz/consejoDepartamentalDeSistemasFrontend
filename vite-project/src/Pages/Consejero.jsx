import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserPlus,
  CalendarPlus,
  RefreshCw,
  Award,
  Bell,
  Search,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, hasErrors, validateDate, validateDateRange, validateText } from "../utils/validators";

export default function Consejero() {
  const { puedeGestionarConsejeros } = useAuth();
  const [consejeros, setConsejeros] = useState([]);
  const [licencias, setLicencias] = useState([]);
  const [q, setQ] = useState("");
  const [claustro, setClaustro] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("");
  const [estado, setEstado] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [modalLicencia, setModalLicencia] = useState(null);
  const [licForm, setLicForm] = useState({ fechaInicio: "", fechaFin: "", motivo: "" });
  const [licErrors, setLicErrors] = useState({});

  const cargar = async () => {
    try {
      const [rCons, rLic] = await Promise.all([
        api.get("/consejeros", {
          params: {
            q: q.trim() || undefined,
            claustro: claustro || undefined,
            tipo: tipoFiltro || undefined,
            estado: estado || undefined,
          },
        }),
        api.get("/licencias"),
      ]);
      setConsejeros(rCons.data || []);
      setLicencias(rLic.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, [claustro, tipoFiltro, estado]);

  const handleRecalcular = async (id) => {
    try {
      const res = await api.post(`/consejeros/${id}/recalcular-faltas`);
      const d = res.data;
      setMensaje(
        d.baja_automatica
          ? `Se aplicó baja automática a ${d.nombre} (${d.faltasConsecutivas} consec. / ${d.faltasAlternadas} alt.). ${
              d.suplente_activado ? `Suplente habilitado: ${d.suplente_activado.nombre}.` : ""
            }`
          : `Faltas recalculadas para ${d.nombre}: ${d.faltasConsecutivas} consecutivas, ${d.faltasAlternadas} alternadas.`
      );
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const handleCerrarMandato = async (c) => {
    if (!window.confirm(`¿Cerrar el mandato de ${c.nombreCompleto}?`)) return;
    try {
      await api.post(`/consejeros/${c.ID_Consejero}/cerrar-mandato`, {});
      setMensaje(`Mandato cerrado para ${c.nombreCompleto}.`);
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const handleGuardarLicencia = async (e) => {
    e.preventDefault();
    const errs = {
      fechaInicio: validateDate(licForm.fechaInicio, "Fecha de inicio", { required: true }),
      fechaFin:
        validateDate(licForm.fechaFin, "Fecha de fin", { required: true }) ||
        validateDateRange(licForm.fechaInicio, licForm.fechaFin, "La fecha de fin no puede ser anterior a la fecha de inicio."),
      motivo: validateText(licForm.motivo, "Motivo", { required: true, min: 3, max: LIMITS.licenciaMotivo }),
    };
    setLicErrors(errs);
    if (hasErrors(errs)) return;

    try {
      const res = await api.post("/licencias", {
        ID_Consejero: modalLicencia.ID_Consejero,
        fechaInicio: licForm.fechaInicio,
        fechaFin: licForm.fechaFin,
        motivo: licForm.motivo.trim(),
      });
      setModalLicencia(null);
      setLicForm({ fechaInicio: "", fechaFin: "", motivo: "" });
      setLicErrors({});
      const sup = res.data?.suplente_activado;
      setMensaje(
        sup
          ? `Licencia registrada. Se activó automáticamente al suplente ${sup.nombre} en reemplazo de ${sup.titular_reemplazado} (RF-US-10).`
          : "Licencia registrada correctamente."
      );
      cargar();
    } catch (err) {
      setLicErrors({ motivo: getErrorMessage(err) });
    }
  };

  const handleFinalizarLicencia = async (idLic) => {
    try {
      await api.post(`/licencias/${idLic}/finalizar`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Padrón de Consejeros y Licencias"
      subtitle="Control reglamentario: baja automática al acumular 3 faltas injustificadas consecutivas o 5 alternadas en el año (art. 12 Reglamento Interno UTN — RF-US-08)"
      actions={
        <>
          <Link
            to="/Constitucion"
            className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0a2558] text-xs font-semibold no-underline"
          >
            Constitución (11 miembros)
          </Link>
          <Link
            to="/Notificacion"
            className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0a2558] text-xs font-semibold no-underline flex items-center gap-1"
          >
            <Bell className="w-3.5 h-3.5" /> Notificar
          </Link>
          {puedeGestionarConsejeros && (
            <Link
              to="/NuevoConsejero"
              className="px-4 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold no-underline flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" /> Nuevo Consejero
            </Link>
          )}
        </>
      }
    >
      {!puedeGestionarConsejeros && (
        <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-medium text-[#0a2558]">
          Modo solo lectura (CU-09): solo el <strong>Administrador</strong> puede crear/editar consejeros, cerrar mandatos o registrar licencias.
        </div>
      )}
      {mensaje && (
        <div className="mb-4 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">
          {mensaje}
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && cargar()}
            placeholder="Buscar consejero por nombre o correo..."
            className="outline-none text-sm w-full"
          />
        </div>
        <select
          value={claustro}
          onChange={(e) => setClaustro(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">Todos los claustros</option>
          <option value="docente">Docente</option>
          <option value="estudiante">Estudiante</option>
          <option value="graduado">Graduado</option>
        </select>
        <select
          value={tipoFiltro}
          onChange={(e) => setTipoFiltro(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">Todos los tipos</option>
          <option value="titular">Titular</option>
          <option value="suplente">Suplente</option>
        </select>
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="con licencia">Con licencia</option>
          <option value="baja">Baja</option>
          <option value="inactivo">Inactivo</option>
        </select>
        <button onClick={cargar} className="px-4 py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">
          Filtrar
        </button>
      </div>

      {/* Tabla Consejeros */}
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#0a2558] text-white text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Consejero</th>
                <th className="px-4 py-3">Claustro / Tipo</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Faltas (Cons. / Alt.)</th>
                <th className="px-4 py-3">Mandato</th>
                {puedeGestionarConsejeros && <th className="px-4 py-3 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {consejeros.map((c) => {
                const alertaFalta = c.faltasConsecutivas >= 2 || c.faltasAlternas >= 4;
                return (
                  <tr key={c.ID_Consejero} className="hover:bg-blue-50/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0a2558] m-0">{c.nombreCompleto}</p>
                      <p className="text-xs text-slate-500 m-0">{c.mail} · {c.celular || "Sin cel."}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">
                      <span className="font-medium text-slate-700">{c.claustro}</span>{" "}
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-[#154696]">{c.tipo}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          c.estado === "Activo"
                            ? "bg-sky-100 text-[#0a2558]"
                            : c.estado === "Con licencia"
                            ? "bg-blue-100 text-[#154696]"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {c.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-bold ${alertaFalta ? "text-[#154696]" : "text-slate-700"}`}>
                        {c.faltasConsecutivas} / 3 consec. · {c.faltasAlternas} / 5 alt.
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {c.fechaInicioMandato || "-"} → {c.fechaFinMandato || "Vigente"}
                      {c.mandatoCerrado && " (Cerrado)"}
                    </td>
                    {puedeGestionarConsejeros && (
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setModalLicencia(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#154696] hover:bg-blue-100 text-xs font-semibold"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" /> Licencia
                        </button>
                        <button
                          onClick={() => handleRecalcular(c.ID_Consejero)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-[#0a2558] hover:bg-sky-100 text-xs font-semibold"
                          title="Recalcular faltas y bajas automáticas"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Evaluar
                        </button>
                        <Link
                          to={`/EditarConsejero/${c.ID_Consejero}`}
                          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold no-underline"
                        >
                          Editar
                        </Link>
                        {!c.mandatoCerrado && (
                          <button
                            onClick={() => handleCerrarMandato(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0a2558] text-white text-xs font-semibold"
                          >
                            <Award className="w-3.5 h-3.5" /> Cerrar mandato
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Licencias registradas */}
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-[#154696] text-white">
          <h2 className="text-sm font-bold m-0">Historial de Licencias ({licencias.length})</h2>
        </div>
        <div className="divide-y divide-blue-50">
          {licencias.length === 0 ? (
            <p className="p-5 text-sm text-slate-500 m-0">No hay licencias registradas.</p>
          ) : (
            licencias.map((l) => (
              <div key={l.ID_Licencia} className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#0a2558] m-0">
                    {l.nombre} {l.apellido} ({l.claustro})
                  </p>
                  <p className="text-xs text-slate-500 m-0">
                    Desde {String(l.fechaInicio)} hasta {String(l.fechaFin)} — {l.motivo}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-[#0a2558]">
                    {l.estado} {l.vigenteHoy ? "(Vigente hoy)" : ""}
                  </span>
                  {puedeGestionarConsejeros && l.estado === "Activa" && (
                    <button
                      onClick={() => handleFinalizarLicencia(l.ID_Licencia)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                    >
                      Finalizar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal Licencia */}
      {modalLicencia && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-blue-100 max-w-md w-full overflow-hidden">
            <div className="bg-[#0a2558] text-white px-5 py-4 flex justify-between items-center">
              <h3 className="text-sm font-bold m-0">Registrar Licencia — {modalLicencia.nombreCompleto}</h3>
              <button onClick={() => setModalLicencia(null)}><XCircle className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleGuardarLicencia} noValidate className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Inicio *</label>
                <input
                  type="date"
                  value={licForm.fechaInicio}
                  onChange={(e) => {
                    setLicForm({ ...licForm, fechaInicio: e.target.value });
                    setLicErrors((p) => ({ ...p, fechaInicio: validateDate(e.target.value, "Fecha de inicio", { required: true }) }));
                  }}
                  className={inputClass(licErrors.fechaInicio)}
                />
                <FieldError message={licErrors.fechaInicio} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Fin *</label>
                <input
                  type="date"
                  value={licForm.fechaFin}
                  onChange={(e) => {
                    setLicForm({ ...licForm, fechaFin: e.target.value });
                    setLicErrors((p) => ({
                      ...p,
                      fechaFin: validateDate(e.target.value, "Fecha de fin", { required: true }) || validateDateRange(licForm.fechaInicio, e.target.value),
                    }));
                  }}
                  className={inputClass(licErrors.fechaFin)}
                />
                <FieldError message={licErrors.fechaFin} />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Motivo *</label>
                  <CharCounter value={licForm.motivo} max={LIMITS.licenciaMotivo} />
                </div>
                <textarea
                  rows={3}
                  maxLength={LIMITS.licenciaMotivo}
                  value={licForm.motivo}
                  onChange={(e) => {
                    setLicForm({ ...licForm, motivo: e.target.value });
                    setLicErrors((p) => ({ ...p, motivo: validateText(e.target.value, "Motivo", { required: true, min: 3, max: LIMITS.licenciaMotivo }) }));
                  }}
                  className={inputClass(licErrors.motivo)}
                />
                <FieldError message={licErrors.motivo} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalLicencia(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold">Cancelar</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Guardar Licencia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </LayoutAdmin>
  );
}
