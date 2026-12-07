import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(() => {
    try {
      const saved = localStorage.getItem("usuario");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const syncPerfil = async () => {
      if (!token) return;
      try {
        setCargando(true);
        const res = await api.get("/auth/me");
        if (res.data?.usuario) {
          setUsuario(res.data.usuario);
          localStorage.setItem("usuario", JSON.stringify(res.data.usuario));
        }
      } catch {
        // Si el token expiro, limpiamos sesion
        setToken(null);
        setUsuario(null);
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
      } finally {
        setCargando(false);
      }
    };
    syncPerfil();
  }, [token]);

  const iniciarSesion = (nuevoToken, nuevoUsuario) => {
    localStorage.setItem("token", nuevoToken);
    localStorage.setItem("usuario", JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setToken(null);
    setUsuario(null);
  };

  const rol = (usuario?.rol || "").toLowerCase();
  const esAdmin = rol === "administrador";
  const esDirector = rol === "director";
  const esSecretaria = rol === "secretaria";
  const esConsejero = rol === "consejero";
  const puedeGestionar = ["administrador", "director", "secretaria"].includes(rol);
  const puedeAprobarActa = ["administrador", "director"].includes(rol);
  const puedeEliminar = ["administrador", "secretaria"].includes(rol);
  const puedeGestionarConsejeros = rol === "administrador";
  const puedeVerConsejeros = ["administrador", "director", "secretaria"].includes(rol);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        cargando,
        estaAutenticado: Boolean(token && usuario),
        rol,
        esAdmin,
        esDirector,
        esSecretaria,
        esConsejero,
        puedeGestionar,
        puedeAprobarActa,
        puedeEliminar,
        puedeGestionarConsejeros,
        puedeVerConsejeros,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
