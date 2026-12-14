import { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, PlusCircle, Trash2 } from "lucide-react";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { CharCounter, FieldError, inputClass } from "../Components/FormFieldFeedback";
import { LIMITS, hasErrors, validateDate, validateText } from "../utils/validators";

export default function TemarioProvisorio() {
  const { puedeGestionar, puedeEliminar } = useAuth();
  const [temas, setTemas] = useState([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [form, setForm] = useState({
    descripcion: "",
    categoria: "docente",
    despacho: "Pendiente",
    fechaIngreso: new Date().toISOString().slice(0, 10),
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [mensaje, setMensaje] = useState("");

  const cargar = async () => {
    try {
      const res = await api.get("/temas", {
        params: { categoria: categoriaFiltro || undefined },
      });
      setTemas(res.data || []);
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  useEffect(() => {
    cargar();
  }, [categoriaFiltro]);

  const crearTema = async (e) => {
    e.preventDefault();
    const errs = {
      descripcion: validateText(form.descripcion, "Descripción del tema", {
        required: true,
        min: 3,
        max: LIMITS.temaDescripcion,
      }),
      fechaIngreso: validateDate(form.fechaIngreso, "Fecha de ingreso", { required: true }),
    };
    setFieldErrors(errs);
    if (hasErrors(errs)) return;

    try {
      await api.post("/temas", { ...form, descripcion: form.descripcion.trim() });
      setForm({ ...form, descripcion: "" });
      setFieldErrors({});
      setMensaje("Tema provisorio cargado.");
      cargar();
    } catch (err) {
      setMensaje(getErrorMessage(err));
    }
  };

  const cambiarDespacho = async (t) => {
    const nuevo = t.despacho === "Despacho" ? "Pendiente" : "Despacho";
    try {
      await api.put(`/temas/${t.ID_Tema}`, { despacho: nuevo });
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const moverOrden = async (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= temas.length) return;
    const copia = [...temas];
    [copia[idx], copia[target]] = [copia[target], copia[idx]];
    const ordenes = copia.map((t, i) => ({ ID_Tema: t.ID_Tema, orden: i + 1 }));
    try {
      await api.put("/temas/reordenar", { ordenes });
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const eliminarTema = async (id) => {
    if (!window.confirm("¿Eliminar tema?")) return;
    try {
      await api.delete(`/temas/${id}`);
      cargar();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin
      title="Temario Provisorio y Orden del Día (ODD)"
      subtitle="Clasificación por categoría, control de despacho y reordenamiento previo a la sesión"
    >
      {mensaje && <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0a2558]">{mensaje}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {puedeGestionar && (
          <form onSubmit={crearTema} noValidate className="lg:col-span-4 bg-white rounded-2xl border border-blue-100 p-5 space-y-3 shadow-xs h-fit">
            <h3 className="text-sm font-bold text-[#0a2558] flex items-center gap-1.5 m-0">
              <PlusCircle className="w-4 h-4 text-[#154696]" /> Agregar Tema al Temario
            </h3>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Descripción *</label>
                <CharCounter value={form.descripcion} max={LIMITS.temaDescripcion} />
              </div>
              <textarea
                rows={3}
                maxLength={LIMITS.temaDescripcion}
                placeholder="Descripción del tema *"
                value={form.descripcion}
                onChange={(e) => {
                  setForm({ ...form, descripcion: e.target.value });
                  setFieldErrors((p) => ({
                    ...p,
                    descripcion: validateText(e.target.value, "Descripción", { required: true, min: 3, max: LIMITS.temaDescripcion }),
                  }));
                }}
                className={inputClass(fieldErrors.descripcion)}
              />
              <FieldError message={fieldErrors.descripcion} />
            </div>
            <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="docente">Docente</option>
              <option value="estudiante">Estudiante</option>
              <option value="otros">Otros</option>
              <option value="general">General</option>
            </select>
            <select value={form.despacho} onChange={(e) => setForm({ ...form, despacho: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="Pendiente">Pendiente</option>
              <option value="Despacho">Con Despacho</option>
            </select>
            <div>
              <input
                type="date"
                value={form.fechaIngreso}
                onChange={(e) => {
                  setForm({ ...form, fechaIngreso: e.target.value });
                  setFieldErrors((p) => ({ ...p, fechaIngreso: validateDate(e.target.value, "Fecha", { required: true }) }));
                }}
                className={inputClass(fieldErrors.fechaIngreso)}
              />
              <FieldError message={fieldErrors.fechaIngreso} />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#154696] text-white text-xs font-semibold">
              Cargar Tema
            </button>
          </form>
        )}

        <div className={`${puedeGestionar ? "lg:col-span-8" : "lg:col-span-12"} bg-white rounded-2xl border border-blue-100 shadow-xs overflow-hidden`}>
          <div className="px-5 py-3.5 bg-[#0a2558] text-white flex flex-wrap justify-between items-center gap-2">
            <span className="text-sm font-bold">Temas Registrados ({temas.length})</span>
            <div className="flex items-center gap-2">
              <select
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-white text-[#0a2558] text-xs font-semibold"
              >
                <option value="">Todas las categorías</option>
                <option value="docente">Docentes</option>
                <option value="estudiante">Estudiantes</option>
                <option value="otros">Otros</option>
              </select>
              <span className="text-xs text-sky-200">
                Con Despacho: {temas.filter((t) => t.despacho === "Despacho").length}
              </span>
            </div>
          </div>
          <div className="divide-y divide-blue-50">
            {temas.map((t, idx) => (
              <div key={t.ID_Tema} className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-blue-50/40">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#0a2558] m-0">
                    #{t.orden || idx + 1} · {t.descripcion}
                  </p>
                  <p className="text-xs text-slate-500 m-0 capitalize">
                    Categoría: {t.categoria} · Estado: {t.estado} · Ingreso: {t.fechaIngreso || "-"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => cambiarDespacho(t)}
                    disabled={!puedeGestionar}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      t.despacho === "Despacho" ? "bg-[#154696] text-white" : "bg-blue-100 text-[#0a2558]"
                    }`}
                  >
                    {t.despacho === "Despacho" ? "Con Despacho" : "Pendiente"}
                  </button>
                  {puedeGestionar && (
                    <>
                      <button onClick={() => moverOrden(idx, -1)} className="p-1.5 rounded-lg bg-blue-50 text-[#154696]" title="Subir orden">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => moverOrden(idx, 1)} className="p-1.5 rounded-lg bg-blue-50 text-[#154696]" title="Bajar orden">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {puedeEliminar && (
                        <button onClick={() => eliminarTema(t.ID_Tema)} className="p-1.5 rounded-lg bg-slate-100 text-slate-700" title="Eliminar tema">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </LayoutAdmin>
  );
}
