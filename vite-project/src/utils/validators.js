// Validaciones centralizadas del Sistema de Gestión del Consejo Departamental (UTN-FRT)
// Sincronizadas 1:1 con backend/app/services/validation_service.py y el esquema de BD (ERS).

export const LIMITS = {
  nombre: 100,
  apellido: 100,
  mail: 150,
  passwordMin: 8,
  passwordMax: 128,
  celular: 30,
  claustro: 50,
  numeroExpediente: 50,
  tipoTramite: 120,
  solicitante: 150,
  dniLegajo: 50,
  responsable: 150,
  destinoSalida: 150,
  descripcionExpediente: 5000,
  motivoReingreso: 1000,
  comisionNombre: 150,
  comisionDescripcion: 255,
  dictamenDescripcion: 255,
  reunionLugar: 150,
  reunionObservaciones: 2000,
  temaDescripcion: 2000,
  actaDescripcion: 15000,
  actaInforme: 5000,
  actaObservaciones: 5000,
  disposicionResumen: 255,
  disposicionDescripcion: 10000,
  licenciaMotivo: 255,
  constitucionDescripcion: 255,
  proclamacionInforme: 255,
  notifAsunto: 200,
  notifMensaje: 2000,
  parametroValor: 255,
  busqueda: 150,
};

export const ALLOWED_FILE_EXTENSIONS = ["pdf", "docx", "xlsx", "jpg", "jpeg", "png"];
export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const EMAIL_RE = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,63}$/;
const NOMBRE_RE = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü'\-.\s]+$/;
const TELEFONO_RE = /^[0-9+\-\s()]{7,30}$/;
const EXP_NUM_RE = /^[A-Za-z0-9/\-_.\s]+$/;
const DNI_LEGAJO_RE = /^[A-Za-z0-9.\-/\s]+$/;
const FECHA_ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const UNSAFE_HTML_RE = /<\s*\/?\s*script\b|javascript\s*:|on\w+\s*=/i;

export function hasUnsafeContent(value) {
  return UNSAFE_HTML_RE.test(String(value || ""));
}

export function validateEmail(value, required = true) {
  const v = String(value || "").trim();
  if (!v) return required ? "El correo electrónico es obligatorio." : "";
  if (v.length > LIMITS.mail) return `El correo no puede superar los ${LIMITS.mail} caracteres.`;
  if (!EMAIL_RE.test(v)) return "El correo electrónico no cumple el formato válido (ej. usuario@frt.utn.edu.ar).";
  return "";
}

export function validateName(value, label = "Nombre", required = true, maxLen = LIMITS.nombre) {
  const v = String(value || "").trim();
  if (!v) return required ? `El campo ${label} es obligatorio.` : "";
  if (v.length < 2) return `${label} debe tener al menos 2 caracteres.`;
  if (v.length > maxLen) return `${label} no puede superar los ${maxLen} caracteres.`;
  if (!NOMBRE_RE.test(v)) return `${label} solo puede contener letras y espacios.`;
  return "";
}

export function validatePhone(value, required = false) {
  const v = String(value || "").trim();
  if (!v) return required ? "El número de celular es obligatorio." : "";
  if (v.length > LIMITS.celular) return `El celular no puede superar los ${LIMITS.celular} caracteres.`;
  const digits = v.replace(/\D/g, "");
  if (!TELEFONO_RE.test(v) || digits.length < 7 || digits.length > 15) {
    return "Ingresá un teléfono válido de 7 a 15 dígitos (ej. 3815123456).";
  }
  return "";
}

export function validatePasswordPolicy(value, required = true) {
  const v = String(value || "");
  if (!v) return required ? "La contraseña es obligatorio completarla." : "";
  if (v.length > LIMITS.passwordMax) return `La contraseña no puede superar los ${LIMITS.passwordMax} caracteres.`;
  const faltantes = [];
  if (v.length < LIMITS.passwordMin) faltantes.push("mínimo 8 caracteres");
  if (!/[A-Z]/.test(v)) faltantes.push("una mayúscula");
  if (!/[a-z]/.test(v)) faltantes.push("una minúscula");
  if (!/[0-9]/.test(v)) faltantes.push("un número");
  if (!/[^A-Za-z0-9\s]/.test(v)) faltantes.push("un carácter especial (ej. !@#$%*)");
  if (faltantes.length > 0) {
    return `La contraseña debe incluir: ${faltantes.join(", ")}.`;
  }
  return "";
}

export function validateText(value, label, { required = false, min = 0, max = 255, pattern = null, patternMsg = "" } = {}) {
  const v = String(value ?? "").trim();
  if (!v) return required ? `El campo ${label} es obligatorio.` : "";
  if (min > 0 && v.length < min) return `${label} debe tener al menos ${min} caracteres.`;
  if (v.length > max) return `${label} no puede superar los ${max} caracteres (actual: ${v.length}).`;
  if (hasUnsafeContent(v)) return `${label} contiene etiquetas o scripts no permitidos por seguridad.`;
  if (pattern && !pattern.test(v)) return patternMsg || `El formato de ${label} no es válido.`;
  return "";
}

export function validateExpNumero(value) {
  return validateText(value, "Número de expediente", {
    required: false,
    max: LIMITS.numeroExpediente,
    pattern: EXP_NUM_RE,
    patternMsg: "Solo se admiten letras, números, '/', '-', '_' y puntos (o 'S/N').",
  });
}

export function validateDniLegajo(value) {
  return validateText(value, "DNI / Legajo", {
    required: false,
    max: LIMITS.dniLegajo,
    pattern: DNI_LEGAJO_RE,
    patternMsg: "El DNI / Legajo contiene caracteres no válidos.",
  });
}

export function validateInteger(value, label, { required = false, min = null, max = null } = {}) {
  const str = String(value ?? "").trim();
  if (!str) return required ? `El campo ${label} es obligatorio.` : "";
  if (!/^-?\d+$/.test(str)) return `${label} debe ser un número entero válido.`;
  const n = Number(str);
  if (min !== null && n < min) return `${label} debe ser mayor o igual a ${min}.`;
  if (max !== null && n > max) return `${label} debe ser menor o igual a ${max}.`;
  return "";
}

export function validateDate(value, label, { required = false, minYear = 1990, maxYear = 2100 } = {}) {
  const v = String(value || "").trim().slice(0, 10);
  if (!v) return required ? `El campo ${label} es obligatorio.` : "";
  if (!FECHA_ISO_RE.test(v)) return `${label} debe tener formato AAAA-MM-DD.`;
  const [y, m, d] = v.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return `${label} no corresponde a una fecha existente.`;
  }
  if (y < minYear || y > maxYear) return `El año de ${label} debe estar entre ${minYear} y ${maxYear}.`;
  return "";
}

export function validateDateRange(start, end, msg = "La fecha de fin no puede ser anterior a la fecha de inicio.") {
  if (start && end && String(start).slice(0, 10) > String(end).slice(0, 10)) {
    return msg;
  }
  return "";
}

export function validateFileUpload(file, allowedExts = ALLOWED_FILE_EXTENSIONS, maxMb = MAX_FILE_SIZE_MB) {
  if (!file) return "Debe seleccionar un archivo para subir.";
  if (file.name.length > 255) return "El nombre del archivo no puede superar los 255 caracteres.";
  const ext = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
  if (!ext || !allowedExts.includes(ext)) {
    return `Formato '.${ext || "sin extensión"}' no permitido. Formatos admitidos: ${allowedExts.join(", ").toUpperCase()}.`;
  }
  if (file.size <= 0) return "El archivo seleccionado está vacío (0 bytes).";
  if (file.size > maxMb * 1024 * 1024) {
    const actualMb = (file.size / (1024 * 1024)).toFixed(2);
    return `El archivo supera el máximo permitido de ${maxMb} MB (actual: ${actualMb} MB).`;
  }
  return "";
}

export function extractApiFieldErrors(err) {
  const campos = err?.response?.data?.campos;
  return campos && typeof campos === "object" ? campos : {};
}

export function hasErrors(errorMap) {
  return Object.values(errorMap || {}).some((msg) => Boolean(msg));
}
