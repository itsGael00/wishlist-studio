import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { EncabezadoEvento } from "@/components/encabezado-evento";
import { requireUser } from "@/lib/auth";
import { EventTabs } from "./event-tabs";

// Marco común de las páginas de UN evento: regresar + encabezado con el
// diseño del evento + pestañas.
export default function EventLayout({ children, params }: LayoutProps<"/panel/eventos/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/panel" className="text-sm underline">
        ← Mis eventos
      </Link>
      <Suspense fallback={<div className="h-40 rounded-2xl bg-gray-100 dark:bg-gray-900" />}>
        <Encabezado params={params} />
      </Suspense>
      {/* Las pestañas leen la URL, que solo se conoce al pedir la página:
          por eso van dentro de <Suspense> (regla de cacheComponents). */}
      <Suspense fallback={<div className="h-10 border-b border-gray-200 dark:border-gray-800" />}>
        <EventTabs />
      </Suspense>
      {children}
    </div>
  );
}

async function Encabezado({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase } = await requireUser();
  // Si el evento es de otra persona, RLS hace que no regrese nada → 404.
  const { data: event } = await supabase
    .from("events")
    .select("id, title, starts_at, status, invite_token, theme, theme_overrides")
    .eq("id", id)
    .maybeSingle();
  if (!event) notFound();

  return <EncabezadoEvento event={event} />;
}
