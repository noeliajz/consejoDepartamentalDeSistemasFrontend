export function inputClass(hasError, extra = "") {
  return `w-full px-3 py-2 rounded-xl border outline-none text-sm transition-colors ${
    hasError
      ? "border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-100"
      : "border-slate-300 focus:border-[#154696] focus:ring-2 focus:ring-blue-100"
  } ${extra}`.trim();
}

export function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="text-[11px] font-semibold text-red-600 mt-1 mb-0" role="alert">
      {message}
    </p>
  );
}

export function CharCounter({ value = "", max }) {
  if (!max) return null;
  const len = String(value || "").length;
  const near = len >= Math.floor(max * 0.9);
  return (
    <span className={`text-[10px] font-medium ${near ? "text-amber-700 font-semibold" : "text-slate-400"}`}>
      {len}/{max}
    </span>
  );
}
