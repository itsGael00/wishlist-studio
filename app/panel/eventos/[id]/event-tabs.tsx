"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

// Pestañas del evento. Es "client" porque necesita saber en qué URL
// estás (usePathname) para resaltar la pestaña activa.
export function EventTabs() {
  const { id } = useParams<{ id: string }>();
  const pathname = usePathname();
  const base = `/panel/eventos/${id}`;

  const tabs = [
    { href: base, label: "Evento" },
    { href: `${base}/regalos`, label: "Regalos" },
    { href: `${base}/asistencia`, label: "Asistencia" },
    { href: `${base}/diseno`, label: "Diseño" },
    { href: `${base}/configuracion`, label: "Configuración" },
  ];

  // Pestañas como botones (más altas, fáciles de tocar). En pantallas
  // angostas se deslizan de lado, pero sin mostrar la barra de scroll:
  // antes salía una barra vertical en la PC porque el borde de abajo
  // (-mb-px) se salía 1 px de la caja.
  return (
    <nav
      aria-label="Secciones del evento"
      className="flex gap-1 overflow-x-auto overflow-y-hidden rounded-2xl border border-gray-200 bg-white p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map((tab) => {
        // "Regalos" sigue activa dentro de /regalos/<id-del-regalo>.
        const active =
          tab.href === base ? pathname === base : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 flex-1 shrink-0 items-center justify-center rounded-xl px-3.5 text-sm font-medium whitespace-nowrap sm:text-[15px] ${
              active ? "bg-gray-900 font-semibold text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
