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

  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-gray-200 dark:border-gray-800">
      {tabs.map((tab) => {
        // "Regalos" sigue activa dentro de /regalos/<id-del-regalo>.
        const active =
          tab.href === base ? pathname === base : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px shrink-0 border-b-2 px-2.5 py-2 text-sm font-medium whitespace-nowrap ${
              active
                ? "border-gray-900 text-gray-900 dark:border-gray-100 dark:text-gray-100"
                : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
