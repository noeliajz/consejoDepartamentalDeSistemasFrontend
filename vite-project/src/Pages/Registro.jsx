import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import logoUtn from "../assets/logo.png";

export default function Registro() {
  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    mail: "",
    celular: "",
    claustro: "Docente",
    tipo: "titular",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nombre.trim() || !form.apellido.trim() || !form.mail.trim() || !form.password) {
      setError("Todos los campos obligatorios deben completarse.");
      return;
    }
    if (form.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    try {
      setLoading(true);
      const res = await api.post("/auth/register", {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        mail: form.mail.trim(),
        celular: form.celular.trim(),
        claustro: form.claustro,
        tipo: form.tipo,
        password: form.password,
      });
      iniciarSesion(res.data.token, res.data.usuario);
      navigate("/Dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "Error al registrarse."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen utn-gradient flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-blue-200 w-full max-w-lg overflow-hidden">
        <div className="bg-[#0a2558] px-6 py-5 flex items-center gap-3 text-white">
          <div className="w-11 h-11 bg-white rounded-xl p-1.5 flex items-center justify-center shrink-0">
            <img src={logoUtn} alt="UTN FRT" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-lg font-bold m-0">Registro de Consejero</h1>
            <p className="text-xs text-sky-200 m-0">Consejo Departamental de Sistemas · UTN FRT</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
          {error && (
            <div className="bg-blue-50 border border-blue-300 text-[#0a2558] text-xs font-medium rounded-xl p-3">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre *</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido *</label>
              <input
                name="apellido"
                value={form.apellido}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo electrónico *</label>
              <input
                type="email"
                name="mail"
                value={form.mail}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Celular (WhatsApp)</label>
              <input
                name="celular"
                value={form.celular}
                onChange={handleChange}
                placeholder="3815123456"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Claustro</label>
              <select
                name="claustro"
                value={form.claustro}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm bg-white"
              >
                <option value="Docente">Docente</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Graduado">Graduado</option>
                <option value="NoDocente">No Docente</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Carácter</label>
              <select
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm bg-white"
              >
                <option value="titular">Titular</option>
                <option value="suplente">Suplente</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contraseña *</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirmar contraseña *</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#154696] outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {loading ? "Creando cuenta..." : "Registrarme"}
          </button>

          <p className="text-center text-xs text-slate-500 m-0">
            ¿Ya tenés usuario?{" "}
            <Link to="/Login" className="text-[#154696] font-semibold hover:underline">
              Iniciar sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
