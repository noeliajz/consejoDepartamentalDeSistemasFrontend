import NavbarHorizontalAdmin from "./NavbarHorizontalAdmin";

export default function LayoutAdmin({ children, title, subtitle, actions }) {
  return (
    <div className="min-h-screen bg-[#eef4fb] text-slate-900 pt-16">
      <NavbarHorizontalAdmin />
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {(title || actions) && (
          <div className="bg-white rounded-2xl border border-blue-100 shadow-xs px-5 py-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              {title && (
                <h1 className="text-xl sm:text-2xl font-bold text-[#0a2558] m-0">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-sm text-slate-500 mt-1 mb-0">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
