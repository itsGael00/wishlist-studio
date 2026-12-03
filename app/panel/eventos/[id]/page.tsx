import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { formatearCodigo } from "@/lib/codigo";
import { isoToLocalInput } from "@/lib/fechas";
import { getOrigin } from "@/lib/sitio";
import { publishEvent, regenerateAccessCode, unpublishEvent, updateEvent } from "../actions";
import { EventForm } from "../event-form";
import { ShareBox } from "./share-box";
import { PublishBox } from "./publish-box";

export const metadata: Metadata = { title: "Evento · WishListStudio" };

export default function EditEventPage({ params }: PageProps<"/panel/eventos/[id]">) {
  return (
    <main className="flex flex-col gap-6">
      <Suspense fallback={<p className="text-gray-500">Cargando evento…</p>}>
        <EditEvent params={params} />
      </Suspense>
    </main>
  );
}

async function EditEvent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase } = await requireUser();
  // Si el evento es de otra persona, RLS hace que no regrese nada → 404.
  const [
    { data: event },
    { count: visibleGifts },
    { count: confirmados },
    { count: apartados },
    { count: sugerencias },
    { data: settings },
  ] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, description, location_text, starts_at, invite_token, access_code, status")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("gifts")
      .select("id", { count: "exact", head: true })
      .eq("event_id", id)
      .eq("is_hidden", false),
    // Resumen (boceto PanelEvento): solo contamos, no traemos los datos.
    supabase
      .from("rsvps")
      .select("id", { count: "exact", head: true })
      .eq("event_id", id)
      .eq("status", "yes"),
    supabase.from("reservations").select("id", { count: "exact", head: true }).eq("event_id", id),
    supabase
      .from("gifts")
      .select("id", { count: "exact", head: true })
      .eq("event_id", id)
      .not("suggested_by_hash", "is", null),
    supabase.from("event_settings").select("require_access_code").eq("event_id", id).maybeSingle(),
  ]);

  if (!event) notFound();
  const published = event.status !== "draft";

  const origin = await getOrigin();

  return (
    <>
      {/* El título ya está en el encabezado del evento (layout.tsx). */}
      <div className="grid grid-cols-3 gap-2">
        <Resumen valor={confirmados ?? 0} texto="Confirmados" />
        <Resumen valor={`${apartados ?? 0}/${visibleGifts ?? 0}`} texto="Regalos apartados" />
        <Resumen valor={sugerencias ?? 0} texto="Sugerencias" />
      </div>
      {/* Issue #27: el link y el código salen hasta que publicas. */}
      {published ? (
        <ShareBox
          link={`${origin}/e/${event.invite_token}`}
          code={formatearCodigo(event.access_code)}
          codeRequired={settings?.require_access_code ?? true}
          eventTitle={event.title}
          regenerate={regenerateAccessCode.bind(null, event.id)}
          unpublish={unpublishEvent.bind(null, event.id)}
        />
      ) : (
        <PublishBox
          eventId={event.id}
          hasDate={!!event.starts_at}
          giftCount={visibleGifts ?? 0}
          publish={publishEvent.bind(null, event.id)}
        />
      )}
      <h2 className="text-xl font-semibold">Datos del evento</h2>
      <EventForm
        action={updateEvent.bind(null, event.id)}
        submitLabel="Guardar cambios"
        defaults={{
          title: event.title,
          description: event.description,
          location_text: event.location_text,
          starts_at_local: event.starts_at ? isoToLocalInput(event.starts_at) : undefined,
        }}
      />
    </>
  );
}

function Resumen({ valor, texto }: { valor: number | string; texto: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-xl border border-gray-200 p-3 dark:border-gray-800">
      <p className="text-2xl font-bold">{valor}</p>
      <p className="text-xs text-gray-600 dark:text-gray-400">{texto}</p>
    </div>
  );
}
