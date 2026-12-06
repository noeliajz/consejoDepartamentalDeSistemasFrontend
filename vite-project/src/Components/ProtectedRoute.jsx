import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { estaAutenticado, rol } = useAuth();

  if (!estaAutenticado) {
    return <Navigate to="/Login" replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(rol)) {
    return <Navigate to="/Dashboard" replace />;
  }

  return children;
}
