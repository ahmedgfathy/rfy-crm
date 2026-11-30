export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  children,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-slate-950 p-5 text-white shadow-xl shadow-slate-900/20 sm:p-6">
      <div
        className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 start-1/3 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-200">
              {eyebrow}
            </p>
          )}
          <h1
            className={`${eyebrow ? "mt-2" : ""} text-2xl font-semibold tracking-tight sm:text-3xl`}
          >
            {title}
          </h1>
          {description && (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{description}</p>
          )}
          {children && <div className="mt-3 flex flex-wrap items-center gap-2">{children}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </section>
  );
}
