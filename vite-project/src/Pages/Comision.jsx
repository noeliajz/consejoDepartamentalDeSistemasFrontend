import { useEffect, useState } from "react";
import { Scale, UserPlus, PlusCircle, FileCheck } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Comision() {
  const { puedeGestionar } = useAuth();
  const [comisiones, setComisiones] = useState([]);
  const [consejeros, setConsejeros] = useState([]);
  const [expedientes, setExpedientes] = useState([]);
  const [selectedCom, setSelectedCom] = useState("");
  const [nuevaCom, setNuevaCom] = useState({ nombre: "", descripcion: "" });
  const [miembroForm, setMiembroForm] = useState({ ID_Consejero: "", esOyente: false });
  const [dictForm, setDictForm] = useState({ ID_Expediente: "", resultado: "Favorable", descripcion: "" });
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

  const crearComision = async (e) => {
    e.preventDefault();
    if (!nuevaCom.nombre.trim()) return;
    try {
      await api.post("/comisiones", nuevaCom);
      setNuevaCom({ nombre: "", descripcion: "" });
      setMensaje("Comisión creada correctamente.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const agregarParticipante = async (e) => {
    e.preventDefault();
    if (!selectedCom || !miembroForm.ID_Consejero) return;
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
    if (!dictForm.ID_Expediente || !dictForm.descripcion.trim()) {
      setMensaje("Seleccioná el expediente e ingresá la fundamentación del dictamen.");
      return;
    }
    try {
      const res = await api.post("/dictamenes", {
        ID_Expediente: Number(dictForm.ID_Expediente),
        resultado: dictForm.resultado,
        descripcion: dictForm.descripcion,
      });
      setDictForm({ ID_Expediente: "", resultado: "Favorable", descripcion: "" });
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
            </div>
          )}
        </div>

        {puedeGestionar && (
          <div className="lg:col-span-5 space-y-5">
            {/* Emitir Dictamen */}
            <form onSubmit={emitirDictamen} className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <FileCheck className="w-4 h-4 text-[#154696]" /> Emitir Dictamen de Comisión
              </h3>
              <select
                value={dictForm.ID_Expediente}
                onChange={(e) => setDictForm({ ...dictForm, ID_Expediente: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Seleccionar expediente...</option>
                {expedientes.map((ex) => (
                  <option key={ex.ID_Expediente} value={ex.ID_Expediente}>
                    {ex.numeroExpediente || `#${ex.ID_Expediente}`} — {ex.descripcion?.slice(0, 45)} ({ex.estado})
                  </option>
                ))}
              </select>
              <select
                value={dictForm.resultado}
                onChange={(e) => setDictForm({ ...dictForm, resultado: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Favorable">Favorable (Pasa a Con Despacho + ODD)</option>
                <option value="Desfavorable">Desfavorable (Rechazado)</option>
              </select>
              <textarea
                rows={3}
                placeholder="Fundamentación del dictamen..."
                value={dictForm.descripcion}
                onChange={(e) => setDictForm({ ...dictForm, descripcion: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button type="submit" className="w-full py-2 rounded-xl bg-[#154696] text-white text-xs font-semibold">
                Emitir Dictamen
              </button>
            </form>

            {/* Agregar integrante / oyente */}
            <form onSubmit={agregarParticipante} className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <UserPlus className="w-4 h-4 text-[#154696]" /> Agregar Integrante / Oyente
              </h3>
              <select
                value={miembroForm.ID_Consejero}
                onChange={(e) => setMiembroForm({ ...miembroForm, ID_Consejero: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Seleccionar consejero...</option>
                {consejeros.map((c) => (
                  <option key={c.ID_Consejero} value={c.ID_Consejero}>
                    {c.nombreCompleto} ({c.claustro})
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={miembroForm.esOyente}
                  onChange={(e) => setMiembroForm({ ...miembroForm, esOyente: e.target.checked })}
                />
                Participa en calidad de Oyente (RF-COM-04)
              </label>
              <button type="submit" className="w-full py-2 rounded-xl bg-[#0a2558] text-white text-xs font-semibold">
                Agregar a Comisión Seleccionada
              </button>
            </form>

            {/* Nueva Comision */}
            <form onSubmit={crearComision} className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
                <PlusCircle className="w-4 h-4 text-[#154696]" /> Crear Comisión
              </h3>
              <input
                placeholder="Nombre de la comisión"
                value={nuevaCom.nombre}
                onChange={(e) => setNuevaCom({ ...nuevaCom, nombre: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                placeholder="Descripción"
                value={nuevaCom.descripcion}
                onChange={(e) => setNuevaCom({ ...nuevaCom, descripcion: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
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
