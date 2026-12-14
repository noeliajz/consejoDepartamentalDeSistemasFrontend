import test from "node:test";
import assert from "node:assert/strict";
import {
  LIMITS,
  extractApiFieldErrors,
  hasErrors,
  validateDate,
  validateDateRange,
  validateEmail,
  validateFileUpload,
  validateInteger,
  validateName,
  validatePasswordPolicy,
  validatePhone,
  validateText,
} from "./validators.js";

test("RNF-SEG-01: validatePasswordPolicy rechaza débiles y acepta robusta", () => {
  assert.notEqual(validatePasswordPolicy("123456", true), "");
  assert.notEqual(validatePasswordPolicy("password123!", true), ""); // sin mayúscula
  assert.notEqual(validatePasswordPolicy("PASSWORD123!", true), ""); // sin minúscula
  assert.notEqual(validatePasswordPolicy("PasswordSinNum!", true), ""); // sin dígito
  assert.notEqual(validatePasswordPolicy("Password2026", true), ""); // sin símbolo
  assert.equal(validatePasswordPolicy("UtnFrt2026!", true), "");
});

test("validateEmail y validateName validan formatos y longitudes máximas", () => {
  assert.equal(validateEmail("admin@frt.utn.edu.ar", true), "");
  assert.notEqual(validateEmail("correo-invalido", true), "");
  assert.notEqual(validateEmail("a".repeat(LIMITS.mail + 5) + "@utn.edu.ar", true), "");

  assert.equal(validateName("María José", "Nombre", true), "");
  assert.notEqual(validateName("Juan123", "Nombre", true), "");
  assert.notEqual(validateName("A".repeat(LIMITS.nombre + 1), "Nombre", true), "");
});

test("validatePhone valida 7-15 dígitos y permite vacío opcional", () => {
  assert.equal(validatePhone("", false), "");
  assert.equal(validatePhone("+54 381 5123456", false), "");
  assert.notEqual(validatePhone("123", false), "");
  assert.notEqual(validatePhone("abc-xyz", false), "");
});

test("validateText bloquea XSS (<script>, javascript:, onerror=) y exceso de caracteres", () => {
  assert.notEqual(validateText("<script>alert(1)</script>", "Descripción", { required: true }), "");
  assert.notEqual(validateText("javascript:alert(1)", "Asunto", { required: true }), "");
  assert.notEqual(validateText("<img src=x onerror=alert(1)>", "Mensaje", { required: true }), "");
  assert.notEqual(validateText("X".repeat(20), "Campo", { max: 10 }), "");
  assert.equal(validateText("Solicitud de equivalencia aprobada", "Descripción", { required: true, min: 5, max: 100 }), "");
});

test("validateDate, validateDateRange y validateInteger", () => {
  assert.equal(validateDate("2026-12-13", "Fecha", { required: true }), "");
  assert.notEqual(validateDate("2026-99-99", "Fecha", { required: true }), "");
  assert.equal(validateDateRange("2026-06-01", "2026-06-15"), "");
  assert.notEqual(validateDateRange("2026-06-20", "2026-06-10"), "");

  assert.equal(validateInteger("5", "Orden", { required: true, min: 1, max: 10 }), "");
  assert.notEqual(validateInteger("0", "Orden", { required: true, min: 1, max: 10 }), "");
  assert.notEqual(validateInteger("abc", "Orden", { required: true, min: 1, max: 10 }), "");
});

test("RF-EXP-11: validateFileUpload rechaza .exe, vacíos y >10 MB; acepta .pdf válido", () => {
  assert.notEqual(validateFileUpload({ name: "virus.exe", size: 1024 }), "");
  assert.notEqual(validateFileUpload({ name: "vacio.pdf", size: 0 }), "");
  assert.notEqual(validateFileUpload({ name: "enorme.pdf", size: 11 * 1024 * 1024 }), "");
  assert.equal(validateFileUpload({ name: "resolucion.pdf", size: 512 * 1024 }), "");
});

test("extractApiFieldErrors y hasErrors mapean respuestas 400 del backend", () => {
  const err = { response: { data: { campos: { mail: "Correo inválido", password: "Débil" } } } };
  const mapped = extractApiFieldErrors(err);
  assert.deepEqual(mapped, { mail: "Correo inválido", password: "Débil" });
  assert.equal(hasErrors(mapped), true);
  assert.equal(hasErrors({ mail: "", password: "" }), false);
});
