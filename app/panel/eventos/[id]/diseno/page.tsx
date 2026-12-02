import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { updateDesign } from "../../actions";
import { DesignForm } from "./design-form";

export const metadata: Metadata = { title: "Diseño · WishListStudio" };

export default function DesignPage({ params }: PageProps<"/panel/eventos/[id]/diseno">) {
  return (
    <main className="flex flex-col gap-6">
      <Suspense fallback={<p className="text-gray-500">Cargando diseño…</p>}>
        <EventDesign params={params} />
      </Suspense>
    </main>
  );
}

async function EventDesign({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase } = await requireUser();
  // Si el evento es de otra persona, RLS hace que no regrese nada → 404.
  const { data: event } = await supabase
    .from("events")
    .select("id, title, event_type, theme, theme_overrides")
    .eq("id", id)
    .maybeSingle();
  if (!event) notFound();

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">Diseño de tu invitación</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Así verán tus invitados la página del evento. Elige un estilo listo, o ajústalo a tu
          gusto en Personalización avanzada.
        </p>
      </div>
      <DesignForm
        action={updateDesign.bind(null, event.id)}
        title={event.title}
        eventType={event.event_type}
        theme={event.theme}
        overrides={event.theme_overrides}
      />
    </>
  );
}
