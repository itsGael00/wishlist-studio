import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Invitacion } from "@/components/invitacion";
import { formatearFecha } from "@/lib/fechas";
import {
  isInviteToken,
  loadCodeRequired,
  loadEventStatus,
  loadEventTheme,
  loadGuestPage,
  readGuestToken,
  type GuestPage as GuestPageData,
} from "@/lib/invitado";
import { disenoFinal } from "@/lib/temas";
import { cancel, enterWithoutCode, reserve, submitAccessCode, submitRsvp, submitSuggestion } from "./actions";
import { CodeForm, EnterForm } from "./code-form";
import { GiftCard } from "./gift-card";
import { RsvpForm } from "./rsvp-form";
import { suaveInv, tarjetaInv, tituloInv } from "./estilos";
import { SuggestForm } from "./suggest-form";

// El título NO lleva el nombre del evento: sin código no se revela nada
// (RN-06b), ni siquiera en la pestaña o en la vista previa de WhatsApp.
// "noindex": que Google no guarde estas páginas.
export const metadata: Metadata = {
  title: "Invitación · WishListStudio",
  robots: { index: false, follow: false },
};

export default function GuestPage({ params }: PageProps<"/e/[token]">) {
  return (
    <Suspense fallback={<p className="py-12 text-center text-gray-500">Cargando invitación…</p>}>
      <Guest params={params} />
    </Suspense>
  );
}

async function Guest({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isInviteToken(token)) notFound();

  // La base de datos decide si este navegador tiene acceso (migración 0004).
  // El estilo se pide al mismo tiempo (migración 0011), para no esperar dos veces.
  const [page, tema] = await Promise.all([
    loadGuestPage(token, await readGuestToken()),
    loadEventTheme(token),
  ]);

  if (page.status === "not_found" || !tema) notFound();

  // disenoFinal revisa el estilo otra vez: si algo no está en las listas, lo ignora.
  const diseno = disenoFinal(tema.theme, tema.theme_overrides);

  return (
    <Invitacion diseno={diseno} semilla={token}>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 p-4 sm:p-6">
        <Contenido token={token} page={page} />
      </main>
    </Invitacion>
  );
}

async function Contenido({
  token,
  page,
}: {
  token: string;
  page: Exclude<GuestPageData, { status: "not_found" }>;
}) {
  if (page.status === "need_code") {
    // Issue #27: si el anfitrión no ha publicado el evento, en vez de pedir
    // el código decimos "Muy pronto". (Solo lo preguntamos aquí, cuando no
    // hay acceso, para no hacer una consulta extra en cada visita normal.)
    const [estado, pideCodigo] = await Promise.all([loadEventStatus(token), loadCodeRequired(token)]);
    if (estado === "draft") {
      return (
        <section className={`${tarjetaInv} my-auto flex flex-col gap-3 py-10 text-center`}>
          <h1 className={`${tituloInv} text-4xl`}>Muy pronto</h1>
          <p className={suaveInv}>
            Quien te invitó todavía está preparando la mesa de regalos. Vuelve a abrir este link
            en unos días.
          </p>
        </section>
      );
    }
    // Migración 0014: si el anfitrión apagó el código, basta con un botón.
    const sinCodigo = pideCodigo === false;
    return (
      <section className={`${tarjetaInv} my-auto flex flex-col gap-6 py-8 text-center`}>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-[0.16em] text-inv-titulos uppercase">Estás invitado</p>
          <h1 className={`${tituloInv} text-4xl`}>Te invitaron a un evento</h1>
          <p className={suaveInv}>
            {sinCodigo
              ? "Toca el botón para ver la invitación y la mesa de regalos."
              : "Escribe el código de acceso que te mandaron junto con el link."}
          </p>
        </div>
        {sinCodigo ? (
          <EnterForm action={enterWithoutCode.bind(null, token)} />
        ) : (
          <CodeForm action={submitAccessCode.bind(null, token)} />
        )}
      </section>
    );
  }

  const { event, settings, gifts, my_rsvp } = page;
  // Para no hacerle escribir su nombre cada vez.
  const defaultName = my_rsvp?.guest_name ?? page.my_name ?? "";
  const available = gifts.filter((g) => !g.reserved).length;

  return (
    <>
      <header className={`${tarjetaInv} flex flex-col gap-2 py-7`}>
        <p className="text-xs font-bold tracking-[0.16em] text-inv-titulos uppercase">Estás invitado</p>
        <h1 className={`${tituloInv} text-4xl break-words`}>{event.title}</h1>
        {event.starts_at && <p className="font-semibold">📅 {formatearFecha(event.starts_at)}</p>}
        {event.location_text && <p className="break-words">📍 {event.location_text}</p>}
        {event.description && (
          <p className={`text-sm break-words whitespace-pre-line ${suaveInv}`}>
            {event.description}
          </p>
        )}
      </header>

      {settings.welcome_message && (
        <p className={`${tarjetaInv} break-words whitespace-pre-line italic`}>
          {settings.welcome_message}
        </p>
      )}

      <section className={`${tarjetaInv} flex flex-col gap-4`}>
        <h2 className={tituloInv}>Confirma tu asistencia</h2>
        <RsvpForm
          action={submitRsvp.bind(null, token)}
          current={my_rsvp}
          defaultName={defaultName}
          allowCompanions={settings.allow_companions}
          maxCompanions={settings.max_companions ?? 0}
        />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className={tituloInv}>Mesa de regalos</h2>
          {gifts.length > 0 && (
            <span className="rounded-inv-boton bg-inv-tarjeta px-3 py-1 text-sm font-semibold">
              {available} de {gifts.length} disponibles
            </span>
          )}
        </div>
        {gifts.length === 0 ? (
          <p className={`${tarjetaInv} ${suaveInv}`}>Todavía no hay regalos en la lista.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {gifts.map((gift) => (
              <GiftCard
                key={gift.id}
                gift={gift}
                defaultName={defaultName}
                reserve={reserve.bind(null, token, gift.id)}
                cancel={cancel.bind(null, token, gift.id)}
              />
            ))}
          </ul>
        )}
        {settings.allow_suggestions && (
          <SuggestForm
            action={submitSuggestion.bind(null, token)}
            defaultName={defaultName}
            // 0 o vacío = sin límite de ese lado (solo es una guía).
            minPrice={Number(settings.suggestion_min_price ?? 0)}
            maxPrice={Number(settings.suggestion_max_price ?? 0)}
            remaining={Math.max(0, 3 - page.my_suggestions)}
          />
        )}
      </section>
    </>
  );
}

