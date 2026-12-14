import { useEffect, useState } from "react";
import { CheckSquare, Lock, Trash2 } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Votacion() {
  const { puedeGestionar, esConsejero } = useAuth();
  const [temas, setTemas] = useState([]);
  const [consejeros, setConsejeros] = useState([]);
  const [selectedTema, setSelectedTema] = useState("");
  const [resultadoTema, setResultadoTema] = useState(null);
  const [idConsejeroVoto, setIdConsejeroVoto] = useState("");
  const [voto, setVoto] = useState("favor");
  const [mensaje, setMensaje] = useState("");

  const cargarBase = async () => {
    try {
      const [rT, rC] = await Promise.all([
        api.get("/temas"),
        puedeGestionar
          ? api.get("/consejeros", { params: { estado: "activo" } })
          : Promise.resolve({ data: [] }),
      ]);
      setTemas(rT.data || []);
      setConsejeros(rC.data || []);
      if (!selectedTema && rT.data?.length) setSelectedTema(String(rT.data[0].ID_Tema));
      if (!idConsejeroVoto && rC.data?.length) setIdConsejeroVoto(String(rC.data[0].ID_Consejero));
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const cargarResultado = async (tid) => {
    if (!tid) return;
    try {
      const res = await api.get(`/votaciones/resultado-tema/${tid}`);
      setResultadoTema(res.data);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargarBase();
  }, []);

  useEffect(() => {
    if (selectedTema) cargarResultado(selectedTema);
  }, [selectedTema]);

  const emitirVoto = async (e) => {
    e.preventDefault();
    setMensaje("");
    if (!selectedTema) {
      setMensaje("Debe seleccionar un tema del Orden del Día para votar.");
      return;
    }
    if (!esConsejero && !idConsejeroVoto) {
      setMensaje("Debe seleccionar el consejero que emite el voto.");
      return;
    }
    try {
      const payload = { ID_Tema: Number(selectedTema), voto };
      if (!esConsejero && idConsejeroVoto) payload.ID_Consejero = Number(idConsejeroVoto);
      const res = await api.post("/votaciones", payload);
      setMensaje(res.data?.mensaje);
      cargarResultado(selectedTema);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const cerrarVotacion = async () => {
    if (!window.confirm("¿Cerrar votación del tema? Se calculará mayoría simple, se actualizará el expediente y se generará Disposición en borrador si resulta Aprobado.")) return;
    try {
      const res = await api.post(`/votaciones/cerrar/${selectedTema}`);
      setMensaje(
        `${res.data?.mensaje}${res.data?.ID_Disposicion ? ` Disposición borrador #${res.data.ID_Disposicion} generada.` : ""}`
      );
      cargarBase();
      cargarResultado(selectedTema);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const eliminarVoto = async (idVot) => {
    const motivo = window.prompt("Ingresá el motivo de eliminación del voto (RF-VOT-03):");
    if (motivo === null) return;
    if (!motivo.trim() || motivo.trim().length < 3) {
      alert("Debe indicar un motivo válido (mínimo 3 caracteres) para eliminar el registro de votación.");
      return;
    }
    try {
      await api.delete(`/votaciones/${idVot}`, { params: { motivo: motivo.trim() } });
      cargarResultado(selectedTema);
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Votación de Temas y Mayoría Simple"
      subtitle="Registro nominal de votos de consejeros presentes, cierre automático y generación de disposiciones"
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={emitirVoto} className="lg:col-span-5 bg-white rounded-2xl border border-blue-100 p-5 space-y-4 shadow-xs h-fit">
          <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-2 m-0">
            <CheckSquare className="w-4 h-4 text-[#154696]" /> Emitir Voto
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tema del Orden del Día</label>
            <select value={selectedTema} onChange={(e) => setSelectedTema(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              {temas.map((t) => (
                <option key={t.ID_Tema} value={t.ID_Tema}>
                  #{t.ID_Tema} — {t.descripcion?.slice(0, 55)} ({t.resultadoVotacion || t.estado})
                </option>
              ))}
            </select>
          </div>

          {!esConsejero && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Consejero</label>
              <select value={idConsejeroVoto} onChange={(e) => setIdConsejeroVoto(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {consejeros.map((c) => (
                  <option key={c.ID_Consejero} value={c.ID_Consejero}>
                    {c.nombreCompleto} ({c.claustro})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sentido del Voto</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "favor", label: "A favor" },
                { id: "contra", label: "En contra" },
                { id: "abstencion", label: "Abstención" },
              ].map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setVoto(op.id)}
                  className={`py-2 rounded-xl text-xs font-semibold border ${
                    voto === op.id
                      ? "bg-[#154696] text-white border-[#154696]"
                      : "bg-blue-50 text-[#0a2558] border-blue-200"
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-xs font-semibold">
            Registrar Voto
          </button>

          {puedeGestionar && selectedTema && (
            <button
              type="button"
              onClick={cerrarVotacion}
              className="w-full py-2.5 rounded-xl bg-[#0a2558] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" /> Cerrar Votación y Calcular Resultado
            </button>
          )}
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0a2558] text-white flex justify-between items-center">
            <span className="text-sm font-bold">Resultados de la Votación</span>
            {resultadoTema && (
              <span className="px-3 py-0.5 rounded-full bg-[#1d63dc] text-xs font-bold">
                {resultadoTema.resultado}
              </span>
            )}
          </div>
          {resultadoTema && (
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                  <p className="text-xl font-extrabold text-[#154696] m-0">{resultadoTema.votos_favor}</p>
                  <p className="text-xs text-slate-600 m-0">A favor</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                  <p className="text-xl font-extrabold text-[#0a2558] m-0">{resultadoTema.votos_contra}</p>
                  <p className="text-xs text-slate-600 m-0">En contra</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                  <p className="text-xl font-extrabold text-sky-700 m-0">{resultadoTema.votos_abstencion}</p>
                  <p className="text-xs text-slate-600 m-0">Abstención</p>
                </div>
                <div className="p-3 rounded-xl bg-[#0a2558] text-white">
                  <p className="text-xl font-extrabold m-0">{resultadoTema.total_votos}</p>
                  <p className="text-xs text-sky-200 m-0">Total</p>
                </div>
              </div>

              <div className="divide-y divide-blue-50 border border-blue-100 rounded-xl">
                {(resultadoTema.detalle_votos || []).map((v) => (
                  <div key={v.ID_Votacion} className="px-4 py-2.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0a2558]">
                      {v.nombre} {v.apellido} ({v.claustro})
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#154696] font-semibold capitalize">
                        {v.voto}
                      </span>
                      {puedeGestionar && !v.cerrada && (
                        <button onClick={() => eliminarVoto(v.ID_Votacion)} className="text-slate-500 hover:text-[#0a2558]">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </LayoutAdmin>
  );
}
