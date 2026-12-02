import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Suspense } from "react";
import { buttonClass } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { ESTADO_EVENTO } from "@/components/encabezado-evento";
import { formatearFecha } from "@/lib/fechas";
import { fontFamily } from "@/lib/letras-invitacion";
import { disenoFinal, pesoTitulo } from "@/lib/temas";

export const metadata: Metadata = { title: "Mi panel · WishListStudio" };

export default function PanelPage() {
  return (
    <main className="flex flex-col gap-6">
      {/* Lo que lee la sesión va dentro de <Suspense>: así lo pide
          Next.js 16 con cacheComponents, y el resto de la página carga al instante. */}
      <Suspense fallback={<p className="text-gray-500">Cargando…</p>}>
        <Greeting />
      </Suspense>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Mis eventos</h2>
        <Link href="/panel/eventos/nuevo" className={buttonClass}>
          + Nuevo evento
        </Link>
      </div>

      <Suspense fallback={<p className="text-gray-500">Cargando eventos…</p>}>
        <EventList />
      </Suspense>
    </main>
  );
}

async function Greeting() {
  const { supabase, userId } = await requireUser();

  // RLS garantiza que solo puedes leer TU perfil.
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .maybeSingle();

  return (
    <h1 className="text-2xl font-bold">
      Hola{profile?.display_name ? `, ${profile.display_name}` : ""} 👋
    </h1>
  );
}

async function EventList() {
  const { supabase } = await requireUser();

  // No filtramos por owner_id aquí: RLS ya regresa solo tus eventos.
  const { data: events, error } = await supabase
    .from("events")
    .select("id, title, starts_at, status, theme, theme_overrides")
    .order("created_at", { ascending: false });

  if (error) return <p className="text-red-600">No se pudieron cargar tus eventos.</p>;
  if (!events || events.length === 0) {
    return <p className="text-gray-600 dark:text-gray-400">Aún no tienes eventos. ¡Crea el primero!</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {events.map((event) => {
        // Cada tarjeta lleva una franja con el diseño de su evento
        // (fondo, color de títulos y emojis) y el título con su letra.
        const d = disenoFinal(event.theme, event.theme_overrides);
        const estado = ESTADO_EVENTO[event.status] ?? ESTADO_EVENTO.draft;
        return (
          <li key={event.id}>
            <Link
              href={`/panel/eventos/${event.id}`}
              className="flex overflow-hidden rounded-xl border border-gray-200 hover:border-gray-900 dark:border-gray-800 dark:hover:border-gray-100"
            >
              <div
                aria-hidden
                className="flex w-16 shrink-0 flex-col items-center justify-center gap-1 border-r-4 text-base"
                style={{ background: d.fondo, borderColor: d.titulos }}
              >
                {d.emojis.slice(0, 3).map((e) => (
                  <span key={e}>{e}</span>
                ))}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p
                    // En modo oscuro el color del título podría no leerse sobre
                    // el panel negro: ahí se usa el color normal (dark:text-inherit).
                    className="text-(--titulo) text-xl leading-tight break-words dark:text-inherit"
                    style={
                      {
                        fontFamily: fontFamily(d.letraTitulo, "serif"),
                        fontWeight: pesoTitulo(d.letraTitulo),
                        "--titulo": d.titulos,
                      } as CSSProperties
                    }
                  >
                    {event.title}
                  </p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${estado.clase}`}>
                    {estado.texto}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {event.starts_at ? formatearFecha(event.starts_at) : "Sin fecha"}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
