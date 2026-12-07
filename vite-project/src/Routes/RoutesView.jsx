import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../Components/ProtectedRoute";
import PaginaPrincipal from "../Pages/PaginaPrincipal";
import Login from "../Pages/Login";
import Registro from "../Pages/Registro";
import OlvidarContrasenia from "../Pages/OlvidarContrasenia";
import Dashboard from "../Pages/Dashboard";
import Expediente from "../Pages/Expediente";
import NuevoExpediente from "../Pages/NuevoExpediente";
import EditarExpediente from "../Pages/EditarExpediente";
import ExpedienteTodos from "../Pages/ExpedienteTodos";
import Comision from "../Pages/Comision";
import Trazabilidad from "../Pages/Trazabilidad";
import Reunion from "../Pages/Reunion";
import NuevaReunion from "../Pages/NuevaReunion";
import EditarReunion from "../Pages/EditarReunion";
import VerReunion from "../Pages/VerReunion";
import TemarioProvisorio from "../Pages/TemarioProvisorio";
import Votacion from "../Pages/Votacion";
import Acta from "../Pages/Acta";
import NuevaActa from "../Pages/NuevaActa";
import EditarActa from "../Pages/EditarActa";
import Disposicion from "../Pages/Disposicion";
import NuevaDisposicion from "../Pages/NuevaDisposicion";
import EditarDisposicion from "../Pages/EditarDisposicion";
import Consejero from "../Pages/Consejero";
import NuevoConsejero from "../Pages/NuevoConsejero";
import EditarConsejero from "../Pages/EditarConsejero";
import Constitucion from "../Pages/Constitucion";
import Usuario from "../Pages/Usuario";
import NuevoUsuario from "../Pages/NuevoUsuario";
import EditarUsuario from "../Pages/EditarUsuario";
import Notificacion from "../Pages/Notificacion";
import Reporte from "../Pages/Reporte";
import Reportes from "../Pages/Reportes";
import Drive from "../Pages/Drive";
import PythonDrive from "../Pages/PythonDrive";
import Auditoria from "../Pages/Auditoria";

const ROLES_GESTION = ["administrador", "director", "secretaria"];

const RoutesView = () => {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<PaginaPrincipal />} />
      <Route path="/Login" element={<Login />} />
      <Route path="/IniciarSesion" element={<Navigate to="/Login" replace />} />
      <Route path="/Registro" element={<Registro />} />
      <Route path="/Registrarse" element={<Navigate to="/Registro" replace />} />
      <Route path="/OlvidarContrasenia" element={<OlvidarContrasenia />} />
      <Route path="/HomePublic" element={<Navigate to="/" replace />} />

      {/* Rutas autenticadas */}
      <Route path="/Dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/HomeAdmin" element={<Navigate to="/Dashboard" replace />} />

      <Route path="/Expediente" element={<ProtectedRoute><Expediente /></ProtectedRoute>} />
      <Route path="/ExpedienteTodos" element={<ProtectedRoute><ExpedienteTodos /></ProtectedRoute>} />
      <Route path="/NuevoExpediente" element={<ProtectedRoute roles={ROLES_GESTION}><NuevoExpediente /></ProtectedRoute>} />
      <Route path="/EditarExpediente/:id" element={<ProtectedRoute roles={ROLES_GESTION}><EditarExpediente /></ProtectedRoute>} />
      <Route path="/Trazabilidad" element={<ProtectedRoute><Trazabilidad /></ProtectedRoute>} />
      <Route path="/Comision" element={<ProtectedRoute><Comision /></ProtectedRoute>} />

      <Route path="/Reunion" element={<ProtectedRoute><Reunion /></ProtectedRoute>} />
      <Route path="/NuevaReunion" element={<ProtectedRoute roles={ROLES_GESTION}><NuevaReunion /></ProtectedRoute>} />
      <Route path="/EditarReunion/:id" element={<ProtectedRoute roles={ROLES_GESTION}><EditarReunion /></ProtectedRoute>} />
      <Route path="/VerReunion/:id" element={<ProtectedRoute><VerReunion /></ProtectedRoute>} />
      <Route path="/TemarioProvisorio" element={<ProtectedRoute><TemarioProvisorio /></ProtectedRoute>} />
      <Route path="/Votacion" element={<ProtectedRoute><Votacion /></ProtectedRoute>} />

      <Route path="/Acta" element={<ProtectedRoute><Acta /></ProtectedRoute>} />
      <Route path="/NuevaActa" element={<ProtectedRoute roles={ROLES_GESTION}><NuevaActa /></ProtectedRoute>} />
      <Route path="/EditarActa/:id" element={<ProtectedRoute roles={ROLES_GESTION}><EditarActa /></ProtectedRoute>} />

      <Route path="/Disposicion" element={<ProtectedRoute><Disposicion /></ProtectedRoute>} />
      <Route path="/NuevaDisposicion" element={<ProtectedRoute roles={ROLES_GESTION}><NuevaDisposicion /></ProtectedRoute>} />
      <Route path="/EditarDisposicion/:id" element={<ProtectedRoute roles={ROLES_GESTION}><EditarDisposicion /></ProtectedRoute>} />

      <Route path="/Consejero" element={<ProtectedRoute roles={ROLES_GESTION}><Consejero /></ProtectedRoute>} />
      <Route path="/NuevoConsejero" element={<ProtectedRoute roles={["administrador"]}><NuevoConsejero /></ProtectedRoute>} />
      <Route path="/EditarConsejero/:id" element={<ProtectedRoute roles={["administrador"]}><EditarConsejero /></ProtectedRoute>} />
      <Route path="/Constitucion" element={<ProtectedRoute><Constitucion /></ProtectedRoute>} />

      <Route path="/Notificacion" element={<ProtectedRoute roles={ROLES_GESTION}><Notificacion /></ProtectedRoute>} />
      <Route path="/Reporte" element={<ProtectedRoute><Reporte /></ProtectedRoute>} />
      <Route path="/Reportes" element={<ProtectedRoute><Reportes /></ProtectedRoute>} />
      <Route path="/Drive" element={<ProtectedRoute><Drive /></ProtectedRoute>} />
      <Route path="/PythonDrive" element={<ProtectedRoute><PythonDrive /></ProtectedRoute>} />

      <Route path="/Usuario" element={<ProtectedRoute roles={["administrador"]}><Usuario /></ProtectedRoute>} />
      <Route path="/NuevoUsuario" element={<ProtectedRoute roles={["administrador"]}><NuevoUsuario /></ProtectedRoute>} />
      <Route path="/EditarUsuario/:id" element={<ProtectedRoute roles={["administrador"]}><EditarUsuario /></ProtectedRoute>} />
      <Route path="/Auditoria" element={<ProtectedRoute roles={ROLES_GESTION}><Auditoria /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default RoutesView;
