"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Resumen" },
  { href: "/transactions", label: "Movimientos" },
  { href: "/collections", label: "Cobros" },
  { href: "/properties", label: "Propiedades" },
  { href: "/works-and-loan", label: "Obra y crédito" },
  { href: "/tax-summary", label: "Fiscal" },
  { href: "/settings", label: "Ajustes" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex w-56 shrink-0 flex-col gap-1 border-r border-line bg-sidebar p-5">
      <div className="mb-7 text-lg font-bold text-accent">
        Cuentas de fincas
      </div>
      {ITEMS.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-lg px-3 py-2 text-sm ${
              active ? "bg-white font-semibold" : "text-muted hover:bg-white/60"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/login"
        className="mt-auto px-3 py-2 text-xs text-muted hover:text-ink-soft"
      >
        Cerrar sesión (demo)
      </Link>
    </aside>
  );
}
