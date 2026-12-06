import { useEffect, useState } from "react";
import { ShieldCheck, FileDown, PlusCircle, CheckCircle2 } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { descargarArchivo, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Constitucion() {
  const { puedeGestionar } = useAuth();
  const [constituciones, setConstituciones] = useState([]);
  const [proclamaciones, setProclamaciones] = useState([]);
  const [formConst, setFormConst] = useState({ fechaInicio: "", fechaFin: "", descripcion: "" });
  const [formProc, setFormProc] = useState({ ID_Constitucion: "", numeroActa: "", fecha: "", informe: "", aprobado: true });
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const [rC, rP] = await Promise.all([api.get("/constituciones"), api.get("/actas-proclamacion")]);
      setConstituciones(rC.data || []);
      setProclamaciones(rP.data || []);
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

  const crearConstitucion = async (e) => {
    e.preventDefault();
    try {
      await api.post("/constituciones", formConst);
      setFormConst({ fechaInicio: "", fechaFin: "", descripcion: "" });
      setMensaje("Constitución registrada correctamente.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const crearProclamacion = async (e) => {
    e.preventDefault();
    try {
      await api.post("/actas-proclamacion", {
        ...formProc,
        ID_Constitucion: Number(formProc.ID_Constitucion),
        numeroActa: Number(formProc.numeroActa),
      });
      setFormProc((p) => ({ ...p, numeroActa: "", fecha: "", informe: "" }));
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

          {/* Actas de Proclamacion */}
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
            <form onSubmit={crearConstitucion} className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <PlusCircle className="w-4 h-4 text-[#154696]" /> Nueva Constitución del Consejo
              </h3>
              <input placeholder="Descripción (ej. Período 2026-2028)" value={formConst.descripcion} onChange={(e) => setFormConst({ ...formConst, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={formConst.fechaInicio} onChange={(e) => setFormConst({ ...formConst, fechaInicio: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="date" value={formConst.fechaFin} onChange={(e) => setFormConst({ ...formConst, fechaFin: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <button type="submit" className="w-full py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">Crear Constitución</button>
            </form>

            <form onSubmit={crearProclamacion} className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <PlusCircle className="w-4 h-4 text-[#154696]" /> Registrar Acta de Proclamación
              </h3>
              <select value={formProc.ID_Constitucion} onChange={(e) => setFormProc({ ...formProc, ID_Constitucion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {constituciones.map((c) => (
                  <option key={c.ID_Constitucion} value={c.ID_Constitucion}>#{c.ID_Constitucion} - {c.descripcion}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="N° Acta" value={formProc.numeroActa} onChange={(e) => setFormProc({ ...formProc, numeroActa: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="date" value={formProc.fecha} onChange={(e) => setFormProc({ ...formProc, fecha: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <textarea rows={3} placeholder="Informe / nómina proclamada" value={formProc.informe} onChange={(e) => setFormProc({ ...formProc, informe: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">Registrar Proclamación</button>
            </form>
          </div>
        )}
      </div>
    </LayoutAdmin>
  );
}
