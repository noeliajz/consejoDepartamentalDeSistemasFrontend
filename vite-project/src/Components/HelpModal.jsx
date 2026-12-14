import { X, HelpCircle, CheckCircle2 } from "lucide-react";

const AYUDA_POR_RUTA = {
  "/Dashboard": {
    titulo: "Panel Principal del Consejo Departamental UTN-FRT",
    pasos: [
      "Visualizá métricas en tiempo real de expedientes, actas, disposiciones y consejeros activos o en licencia.",
      "Revisá la sección de Alertas Reglamentarias: el sistema avisa al Director y Secretaría al alcanzar 2 faltas consecutivas / 4 alternadas y aplica baja automática al llegar a 3 consecutivas o 5 alternadas.",
      "Usá los accesos rápidos para cargar expedientes, convocar sesiones o emitir notificaciones por WhatsApp y Email.",
    ],
  },
  "/Expediente": {
    titulo: "Gestión de Expedientes",
    pasos: [
      "Creá expedientes con número (o S/N), tipo de trámite, solicitante, DNI/Legajo y categoría.",
      "Derivá un expediente a una Comisión para que emita su dictamen. Al recibir dictamen favorable pasa automáticamente a 'Con Despacho' y queda de solo lectura.",
      "Si un expediente fue 'Rechazado', podés usar el botón Reingresar adjuntando documentación o informe anexo.",
    ],
  },
  "/Comision": {
    titulo: "Comisiones, Miembros, Oyentes y Dictámenes",
    pasos: [
      "Seleccioná una comisión para ver sus integrantes, oyentes y expedientes asignados.",
      "Podés registrar asistencia de comisión, agregar consejeros u oyentes y emitir Dictámenes (Favorable / Desfavorable).",
      "Al emitir un Dictamen Favorable, el expediente pasa automáticamente a 'Con Despacho' y se genera el tema provisorio para el Orden del Día.",
    ],
  },
  "/Reunion": {
    titulo: "Sesiones y Reuniones del Consejo",
    pasos: [
      "Creá reuniones Ordinarias (límite anual: 8 con aviso automático) o Extraordinarias.",
      "Convocá a los consejeros activos con al menos 5 días hábiles de anticipación por WhatsApp y Email.",
      "Iniciá formalmente la sesión verificando quórum y cerrala al finalizar para congelar votaciones, calcular faltas/bajas y generar el Acta Borrador.",
    ],
  },
  "/Notificacion": {
    titulo: "Notificaciones por WhatsApp y Correo",
    pasos: [
      "Seleccioná consejeros reales activos o filtrá por claustro para enviar citaciones o comunicaciones oficiales.",
      "El backend despacha por WhatsApp Business API (Meta Cloud) y SMTP, registra el historial en BD y genera enlaces directos wa.me como respaldo inmediato.",
    ],
  },
  "/Votacion": {
    titulo: "Votación de Temas del Orden del Día",
    pasos: [
      "Elegí el tema tratado y registrá los votos (A favor, En contra, Abstención) de los consejeros presentes.",
      "Los consejeros logueados también pueden emitir su voto en vivo.",
      "Al cerrar la votación, el sistema calcula mayoría simple, actualiza el expediente vinculado y genera la Disposición en borrador si resulta Aprobado.",
    ],
  },
  "/Acta": {
    titulo: "Actas de Sesión",
    pasos: [
      "Al cerrar una reunión se genera automáticamente un Acta en estado Borrador con presentes y votaciones.",
      "Podés editar el borrador, agregar Informe de Dirección u Observaciones, descargar el PDF oficial y subirlo a Google Drive.",
      "Una vez Aprobada, el acta queda bloqueada (inmutable).",
    ],
  },
  "/Disposicion": {
    titulo: "Disposiciones de Consejo y Dirección",
    pasos: [
      "Consultá disposiciones autogeneradas por votación o cargá nuevas disposiciones manuales (de Consejo o Dirección).",
      "Solo las disposiciones en estado Borrador pueden eliminarse.",
      "Descargá cualquier disposición en formato PDF institucional UTN-FRT o subila a Google Drive.",
    ],
  },
  "/Consejero": {
    titulo: "Consejeros y Licencias",
    pasos: [
      "Consultá el padrón de consejeros titulares y suplentes por claustro, su estado efectivo y conteo de faltas (límite art. 12: 3 consecutivas / 5 alternadas).",
      "Registrá licencias con fecha de inicio, fin y motivo para justificar automáticamente inasistencias y activar un suplente disponible del mismo claustro.",
      "Podés cerrar mandatos finalizados o recalcular faltas para activar suplentes disponibles.",
    ],
  },
  "/Trazabilidad": {
    titulo: "Trazabilidad Histórica de Expedientes",
    pasos: [
      "Buscá cualquier expediente por código o seleccionándolo de la lista para ver su línea de tiempo completa.",
      "Visualizá cambios de estado, usuarios responsables, dictámenes de comisión y archivos adjuntos.",
      "Exportá el informe completo de trazabilidad en formato PDF o Excel institucional.",
    ],
  },
  "/Reporte": {
    titulo: "Reportes y Estadísticas del Consejo",
    pasos: [
      "Filtrá métricas por año, mes, comisión, reunión o porcentaje mínimo de asistencia.",
      "Revisá indicadores de consejeros (asistencia, licencias, votos emitidos), comisiones (dictámenes y tiempo promedio) y sesiones.",
      "Descargá reportes consolidados en PDF, Excel (XLSX) o CSV, o subilos a Google Drive.",
    ],
  },
  "/Constitucion": {
    titulo: "Constitución del Consejo y Actas de Proclamación",
    pasos: [
      "Controlá la integración reglamentaria de 11 miembros titulares: 1 Director, 5 Docentes, 3 Estudiantes y 2 Graduados.",
      "Usá el selector interactivo de miembros por claustro al crear una nueva constitución (cierra automáticamente la anterior tras confirmación).",
      "Registrá y descargá en PDF las Actas de Proclamación vinculadas a cada período.",
    ],
  },
  "/TemarioProvisorio": {
    titulo: "Temario Provisorio y Orden del Día",
    pasos: [
      "Cargá temas provisorios o filtralos por categoría (Docente, Estudiante, Otros, General).",
      "Reordená puntos antes del inicio de sesión; cualquier modificación del ODD notifica automáticamente a los consejeros citados.",
      "Exportá el Orden del Día en formato PDF oficial desde el detalle de cada reunión.",
    ],
  },
  "/Auditoria": {
    titulo: "Auditoría del Sistema y Parámetros Operativos",
    pasos: [
      "Consultá el registro cronológico inmutable de acciones críticas filtrando por entidad, acción y rango de fechas.",
      "Como Administrador, ajustá parámetros operativos (umbrales art. 12, días hábiles de citación, formatos y tamaño máximo de adjuntos).",
    ],
  },
  "/Usuario": {
    titulo: "Gestión de Usuarios y Roles (RBAC)",
    pasos: [
      "Creá cuentas asignando rol (Administrador, Director, Secretaría o Consejero); el sistema envía un correo de bienvenida automático con acceso al manual.",
      "Desbloqueá cuentas bloqueadas tras 3 intentos fallidos y gestioná bajas lógicas preservando la retención histórica de 10 años.",
    ],
  },
  "/PythonDrive": {
    titulo: "Repositorio Google Drive Institucional",
    pasos: [
      "Subí documentos oficiales en formatos permitidos (PDF, DOCX, XLSX, JPG, PNG) de hasta 10 MB.",
      "Creá documentos de Google Docs o planillas de Google Sheets directamente en la carpeta institucional del Consejo.",
    ],
  },
  "/Login": {
    titulo: "Ayuda de Inicio de Sesión",
    pasos: [
      "Ingresá tu correo institucional registrado y contraseña. Luego de 3 intentos fallidos consecutivos, la cuenta se bloquea por seguridad.",
      "Si olvidaste tu contraseña, usá '¿Olvidaste tu contraseña?' para recibir un enlace y código de recuperación válido por 30 minutos.",
    ],
  },
  "/Registro": {
    titulo: "Ayuda de Registro de Consejero",
    pasos: [
      "Completá tus datos personales, claustro y carácter. La contraseña debe tener mínimo 8 caracteres con mayúscula, minúscula, número y símbolo.",
      "Para completar el alta debés aceptar el Consentimiento Informado de Datos Personales (Ley 27.457). Las cuentas públicas se crean con rol Consejero.",
    ],
  },
};

export default function HelpModal({ pathname = "/Dashboard", onClose }) {
  const key =
    Object.keys(AYUDA_POR_RUTA).find((k) => pathname.startsWith(k)) || "/Dashboard";
  const info = AYUDA_POR_RUTA[key];

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-blue-100 max-w-lg w-full overflow-hidden">
        <div className="bg-[#0a2558] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-sky-300" />
            <h3 className="text-base font-bold m-0">{info.titulo}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-blue-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-3">
          {info.pasos.map((paso, idx) => (
            <div key={idx} className="flex items-start gap-3 bg-blue-50/70 border border-blue-100 rounded-xl p-3">
              <CheckCircle2 className="w-5 h-5 text-[#154696] shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700 m-0 leading-relaxed">{paso}</p>
            </div>
          ))}
          <div className="pt-2 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#154696] hover:bg-[#1d63dc] text-white text-sm font-semibold"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
