import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0C0C0E] p-4 text-center">
      <span
        style={{ fontFamily: "var(--font-bebas)" }}
        className="text-8xl tracking-widest text-[#44C8F5]"
      >
        403
      </span>
      <h1 className="mt-2 text-xl font-semibold text-[#F0F0F5]">Acceso no permitido</h1>
      <p className="mt-1 mb-8 text-sm text-[#8888AA]">
        No tenés permiso para acceder a esta sección.
      </p>
      <Link
        href="/dashboard"
        className="flex h-10 items-center rounded-xl bg-[#44C8F5] px-6 text-sm font-semibold text-[#0C0C0E] transition-colors hover:bg-[#44C8F5]/90"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
