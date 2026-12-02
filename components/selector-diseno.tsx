"use client";

import { useState } from "react";
import { Invitacion } from "@/components/invitacion";
import { disenoFinal, ESTILOS, ESTILOS_IDS, TIPOS_EVENTO, type EstiloId } from "@/lib/temas";

// Elegir el tipo de evento y el estilo de la invitación, con vista previa.
// Se usa en "Nuevo evento" y en la pestaña "Diseño" del evento.
//
// Es "client" porque la vista previa cambia al instante, sin guardar.
// Lo elegido viaja al servidor en dos campos ocultos: event_type y theme.
// (El servidor lo vuelve a revisar con zod: nunca confiamos en el navegador.)
export function SelectorDiseno({
  tipoInicial = "otro",
  estiloInicial,
  titulo,
}: {
  tipoInicial?: string;
  estiloInicial?: string;
  titulo: string; // el nombre que sale en la vista previa
}) {
  const [tipo, setTipo] = useState(tipoInicial);
  const tipoActual = TIPOS_EVENTO.find((t) => t.id === tipo) ?? TIPOS_EVENTO[TIPOS_EVENTO.length - 1];
  const [estilo, setEstilo] = useState<EstiloId>(
    (ESTILOS_IDS as readonly string[]).includes(estiloInicial ?? "")
      ? (estiloInicial as EstiloId)
      : tipoActual.estilo,
  );
  const sugerido = tipoActual.estilo;
  const diseno = disenoFinal(estilo, {});

  return (
    <div className="flex flex-col gap-6">
      <input type="hidden" name="event_type" value={tipoActual.id} />
      <input type="hidden" name="theme" value={estilo} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">¿Qué vas a celebrar?</legend>
        <div className="grid grid-cols-3 gap-2">
          {TIPOS_EVENTO.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === tipoActual.id}
              // Al cambiar el tipo, te sugerimos su estilo (lo puedes cambiar abajo).
              onClick={() => {
                setTipo(t.id);
                setEstilo(t.estilo);
              }}
              className={`min-h-11 rounded-lg border px-1.5 py-2 text-sm font-semibold ${
                t.id === tipoActual.id
                  ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
                  : "border-gray-300 hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-100"
              }`}
            >
              {t.nombre}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Diseño de la invitación</legend>
        <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">
          Te sugerimos <strong>{ESTILOS[sugerido].nombre}</strong> para{" "}
          {tipoActual.id === "otro" ? "tu evento" : tipoActual.nombre.toLowerCase()}. Puedes cambiarlo.
        </p>
        <div className="flex flex-col gap-2">
          {ESTILOS_IDS.map((id) => {
            const e = ESTILOS[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={id === estilo}
                onClick={() => setEstilo(id)}
                className={`flex min-h-13 items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-semibold ${
                  id === estilo
                    ? "border-2 border-gray-900 dark:border-white"
                    : "border border-gray-300 hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-100"
                }`}
              >
                <span
                  aria-hidden
                  className="size-7 shrink-0 rounded-lg border border-gray-300"
                  style={{ background: `linear-gradient(135deg, ${e.fondo} 50%, ${e.titulos} 50%)` }}
                />
                <span className="flex-1">
                  {e.nombre}
                  <span className="block text-xs font-normal text-gray-600 dark:text-gray-400">{e.pista}</span>
                </span>
                {id === sugerido && (
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Sugerido</span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium">Vista previa · así lo verán tus invitados</h2>
        <VistaPrevia diseno={diseno} titulo={titulo} />
      </section>
    </div>
  );
}

// Una versión chiquita de la invitación (mismo marco que la página real).
export function VistaPrevia({ diseno, titulo }: { diseno: ReturnType<typeof disenoFinal>; titulo: string }) {
  return (
    <Invitacion
      diseno={diseno}
      semilla="vista-previa"
      fijo={false}
      className="gap-3 overflow-hidden rounded-2xl border border-gray-200 p-4 dark:border-gray-800"
    >
      <div className="flex flex-col gap-1.5 rounded-inv-tarjeta bg-inv-tarjeta p-5">
        <p className="text-[10px] font-bold tracking-[0.16em] text-inv-titulos uppercase">Estás invitado</p>
        <p className="font-inv-titulo text-3xl leading-tight break-words text-inv-titulos">{titulo}</p>
        <p className="text-sm">Sábado 30 de enero · 7:00 p.m.</p>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-inv-tarjeta bg-inv-tarjeta p-3.5">
        <span className="font-semibold">Audífonos</span>
        <span className="rounded-inv-boton bg-inv-boton px-4 py-2 text-sm font-semibold text-inv-boton-letra">
          Lo aparto
        </span>
      </div>
    </Invitacion>
  );
}
