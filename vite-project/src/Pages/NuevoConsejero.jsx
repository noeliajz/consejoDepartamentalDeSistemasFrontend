import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LayoutAdmin from "../Components/LayoutAdmin";
import api, { getErrorMessage } from "../services/api";
import { FieldError, inputClass } from "../Components/FormFieldFeedback";
import {
  extractApiFieldErrors,
  hasErrors,
  validateDate,
  validateDateRange,
} from "../utils/validators";

export default function NuevoConsejero() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState([]);
  const [constituciones, setConstituciones] = useState([]);
  const [form, setForm] = useState({
    ID_Usuario: "",
    ID_Constitucion: "",
    fechaInicioMandato: new Date().toISOString().slice(0, 10),
    fechaFinMandato: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/usuarios"), api.get("/constituciones")])
      .then(([rU, rC]) => {
        setUsuarios(rU.data || []);
        setConstituciones(rC.data || []);
        if (rC.data?.length) {
          setForm((prev) => ({ ...prev, ID_Constitucion: String(rC.data[0].ID_Constitucion) }));
        }
      })
      .catch(() => {});
  }, []);

  const validar = (nextForm = form) => {
    const errs = {
      ID_Usuario: !nextForm.ID_Usuario ? "Debe seleccionar un usuario existente." : "",
      fechaInicioMandato: validateDate(nextForm.fechaInicioMandato, "Inicio de mandato", { required: true }),
      fechaFinMandato:
        validateDate(nextForm.fechaFinMandato, "Fin de mandato", { required: false }) ||
        validateDateRange(
          nextForm.fechaInicioMandato,
          nextForm.fechaFinMandato,
          "La fecha de fin de mandato no puede ser anterior al inicio."
        ),
    };
    setFieldErrors(errs);
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (hasErrors(validar(form))) return;

    try {
      await api.post("/consejeros", {
        ID_Usuario: Number(form.ID_Usuario),
        ID_Constitucion: form.ID_Constitucion ? Number(form.ID_Constitucion) : undefined,
        fechaInicioMandato: form.fechaInicioMandato,
        fechaFinMandato: form.fechaFinMandato || null,
      });
      navigate("/Consejero");
    } catch (err) {
      setFieldErrors((p) => ({ ...p, ...extractApiFieldErrors(err) }));
      setError(getErrorMessage(err));
    }
  };

  return (
    <LayoutAdmin title="Registrar Nuevo Consejero" subtitle="Asociación de un usuario al padrón del Consejo Departamental">
      <div className="bg-white rounded-2xl border border-blue-100 shadow-xs p-6 max-w-xl">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900">{error}</div>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Usuario *</label>
            <select
              value={form.ID_Usuario}
              onChange={(e) => {
                const nf = { ...form, ID_Usuario: e.target.value };
                setForm(nf);
                setFieldErrors((p) => ({ ...p, ID_Usuario: !e.target.value ? "Debe seleccionar un usuario." : "" }));
              }}
              className={inputClass(fieldErrors.ID_Usuario, "bg-white")}
            >
              <option value="">Seleccionar usuario...</option>
              {usuarios.map((u) => (
                <option key={u.ID_Usuario} value={u.ID_Usuario}>
                  {u.nombre} {u.apellido} ({u.claustro} · {u.tipo} · {u.rol})
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.ID_Usuario} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Constitución</label>
            <select value={form.ID_Constitucion} onChange={(e) => setForm({ ...form, ID_Constitucion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              {constituciones.map((c) => (
                <option key={c.ID_Constitucion} value={c.ID_Constitucion}>
                  #{c.ID_Constitucion} — {c.descripcion} ({c.estado})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Inicio Mandato *</label>
              <input
                type="date"
                value={form.fechaInicioMandato}
                onChange={(e) => {
                  const nf = { ...form, fechaInicioMandato: e.target.value };
                  setForm(nf);
                  validar(nf);
                }}
                className={inputClass(fieldErrors.fechaInicioMandato)}
              />
              <FieldError message={fieldErrors.fechaInicioMandato} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fin Mandato</label>
              <input
                type="date"
                value={form.fechaFinMandato}
                onChange={(e) => {
                  const nf = { ...form, fechaFinMandato: e.target.value };
                  setForm(nf);
                  validar(nf);
                }}
                className={inputClass(fieldErrors.fechaFinMandato)}
              />
              <FieldError message={fieldErrors.fechaFinMandato} />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#154696] text-white text-sm font-semibold">Guardar</button>
            <button type="button" onClick={() => navigate("/Consejero")} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          </div>
        </form>
      </div>
    </LayoutAdmin>
  );
}
