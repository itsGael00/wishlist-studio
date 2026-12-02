import Link from "next/link";
import { Invitacion } from "@/components/invitacion";
import { formatearFecha } from "@/lib/fechas";
import { disenoFinal, ESTILOS, estiloSchema } from "@/lib/temas";

export const ESTADO_EVENTO: Record<string, { texto: string; clase: string }> = {
  draft: { texto: "Borrador", clase: "bg-gray-100 text-gray-700" },
  published: { texto: "Publicado", clase: "bg-green-100 text-green-800" },
  closed: { texto: "Cerrado", clase: "bg-gray-100 text-gray-700" },
};

// Encabezado de un evento en el panel (boceto PanelEvento.dc.html).
// El panel es neutro; SOLO este encabezado lleva el diseño del evento,
// para que el anfitrión vea de un vistazo cómo se ve su invitación.
export function EncabezadoEvento({
  event,
}: {
  event: {
    id: string;
    title: string;
    starts_at: string | null;
    status: string;
    invite_token: string;
    theme: string;
    theme_overrides: unknown;
  };
}) {
  // En el encabezado van pocos emojis: el texto va directo sobre el fondo
  // (sin tarjeta) y con muchos costaría leerlo.
  const diseno = { ...disenoFinal(event.theme, event.theme_overrides), cantidad: "pocos" as const };
  const estilo = ESTILOS[estiloSchema.safeParse(event.theme).data ?? "minimalista"];
  const estado = ESTADO_EVENTO[event.status] ?? ESTADO_EVENTO.draft;
  const publicado = event.status !== "draft";

  return (
    <Invitacion
      diseno={diseno}
      semilla={event.invite_token}
      fijo={false}
      className="gap-4 overflow-hidden rounded-2xl px-5 pt-5 pb-4"
    >
      <div className="flex flex-col gap-1.5">
        <span className={`self-start rounded-full px-2 py-0.5 text-xs font-semibold ${estado.clase}`}>
          {estado.texto}
        </span>
        <h1 className="font-inv-titulo text-3xl leading-tight break-words text-inv-titulos">{event.title}</h1>
        <p className="text-sm">
          {event.starts_at ? formatearFecha(event.starts_at) : "Sin fecha"} · Diseño {estilo.nombre}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {publicado ? (
          // Abre la página real del invitado en otra pestaña. Te pedirá el
          // código (está abajo, en "Compartir con tus invitados").
          <a
            href={`/e/${event.invite_token}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-center rounded-inv-boton bg-inv-boton px-3 text-center text-sm font-semibold text-inv-boton-letra hover:brightness-110"
          >
            👁 Ver como invitado
          </a>
        ) : (
          <span className="flex min-h-11 items-center justify-center rounded-inv-boton bg-inv-tarjeta px-3 text-center text-xs">
            Publica el evento para verlo como invitado
          </span>
        )}
        <Link
          href={`/panel/eventos/${event.id}/diseno`}
          className="flex min-h-11 items-center justify-center rounded-inv-boton border border-inv-texto/20 bg-inv-tarjeta px-3 text-center text-sm font-semibold hover:border-inv-boton"
        >
          🎨 Cambiar diseño
        </Link>
      </div>
    </Invitacion>
  );
}
