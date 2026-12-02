"use client";

import { useState } from "react";
import { Invitacion } from "@/components/invitacion";
import { Personalizacion } from "@/components/personalizacion";
import {
  ajustesSchema,
  COLORES,
  COLORES_TEXTO,
  CONTRASTE_TEXTO,
  CONTRASTE_TITULOS,
  disenoFinal,
  ESTILOS,
  ESTILOS_IDS,
  seLee,
  TIPOS_EVENTO,
  type Ajustes,
  type EstiloId,
} from "@/lib/temas";

// Elegir el tipo de evento y el estilo de la invitación, con vista previa.
// Se usa en "Nuevo evento" y en la pestaña "Diseño" del evento.
//
// Es "client" porque la vista previa cambia al instante, sin guardar.
// Lo elegido viaja al servidor en campos ocultos: event_type, theme y
// (con Personalización avanzada) theme_overrides en formato JSON.
// (El servidor lo vuelve a revisar con zod: nunca confiamos en el navegador.)
export function SelectorDiseno({
  tipoInicial = "otro",
  estiloInicial,
  ajustesIniciales,
  conAvanzada = false,
  titulo,
}: {
  tipoInicial?: string;
  estiloInicial?: string;
  ajustesIniciales?: unknown; // lo que hay guardado en theme_overrides
  conAvanzada?: boolean; // mostrar "Personalización avanzada" (pestaña Diseño)
  titulo: string; // el nombre que sale en la vista previa
}) {
  const [tipo, setTipo] = useState(tipoInicial);
  const tipoActual = TIPOS_EVENTO.find((t) => t.id === tipo) ?? TIPOS_EVENTO[TIPOS_EVENTO.length - 1];
  const [estilo, setEstilo] = useState<EstiloId>(
    (ESTILOS_IDS as readonly string[]).includes(estiloInicial ?? "")
      ? (estiloInicial as EstiloId)
      : tipoActual.estilo,
  );
  // Los cambios de Personalización avanzada. Vacío = el estilo tal cual.
  const [ajustes, setAjustes] = useState<Ajustes>(() => ajustesSchema.safeParse(ajustesIniciales).data ?? {});
  const [aviso, setAviso] = useState("");
  const sugerido = tipoActual.estilo;
  const diseno = disenoFinal(estilo, ajustes);
  const personalizado = Object.keys(ajustes).length > 0;

  // Elegir un estilo listo empieza limpio (sin ajustes), como en el boceto.
  function elegirEstilo(id: EstiloId) {
    setEstilo(id);
    setAjustes({});
    setAviso("");
  }

  function cambiar(cambio: Ajustes) {
    setAjustes((a) => ({ ...a, ...cambio }));
    setAviso("");
  }

  // Al cambiar el fondo, si un color ya no se lee, lo cambiamos solo y avisamos.
  function cambiarFondo(fondo: string) {
    const primero = (lista: readonly string[], minimo: number) =>
      lista.find((c) => seLee(c, fondo, minimo)) ?? lista[0];
    const todos = COLORES.map((c) => c.hex);
    const titulos = seLee(diseno.titulos, fondo, CONTRASTE_TITULOS) ? diseno.titulos : primero(todos, CONTRASTE_TITULOS);
    const texto = seLee(diseno.texto, fondo, CONTRASTE_TEXTO) ? diseno.texto : primero(COLORES_TEXTO, CONTRASTE_TEXTO);
    const botones = seLee(diseno.botones, fondo, CONTRASTE_TITULOS) ? diseno.botones : primero(todos, CONTRASTE_TITULOS);
    const cambiados = [
      titulos !== diseno.titulos && "títulos",
      texto !== diseno.texto && "texto",
      botones !== diseno.botones && "botones",
    ].filter(Boolean);
    setAjustes((a) => ({ ...a, fondo, titulos, texto, botones } as Ajustes));
    setAviso(
      cambiados.length
        ? `Ajustamos el color de ${cambiados.join(", ")} para que se lea bien sobre el nuevo fondo.`
        : "",
    );
  }

  const vistaPrevia = (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-medium">Vista previa · así lo verán tus invitados</h2>
      <VistaPrevia diseno={diseno} titulo={titulo} />
    </section>
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Con Personalización avanzada, la vista previa va arriba y se queda
          pegada al hacer scroll, para que veas cada cambio al instante. */}
      {conAvanzada && (
        <div className="sticky top-0 z-10 -mx-1 bg-background px-1 pt-1 pb-2">{vistaPrevia}</div>
      )}
      <input type="hidden" name="event_type" value={tipoActual.id} />
      <input type="hidden" name="theme" value={estilo} />
      {conAvanzada && <input type="hidden" name="theme_overrides" value={JSON.stringify(ajustes)} />}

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
                elegirEstilo(t.estilo);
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
                onClick={() => elegirEstilo(id)}
                className={`flex min-h-13 items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-semibold ${
                  id === estilo
                    ? `border-2 border-gray-900 dark:border-white ${personalizado ? "border-dashed" : ""}`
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
        {personalizado && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Basado en <strong>{ESTILOS[estilo].nombre}</strong>, con tus cambios.
          </p>
        )}
      </fieldset>

      {conAvanzada && (
        <Personalizacion
          diseno={diseno}
          nombreEstilo={ESTILOS[estilo].nombre}
          aviso={aviso}
          onCambio={cambiar}
          onFondo={cambiarFondo}
          onRestablecer={() => elegirEstilo(estilo)}
        />
      )}

      {!conAvanzada && vistaPrevia}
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
