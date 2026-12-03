"use client";

import { useState } from "react";
import { fontFamily } from "@/lib/letras-invitacion";
import {
  CANTIDADES,
  coloresPermitidos,
  EMOJIS,
  FONDOS_POR_GRUPO,
  grupoDeFondo,
  LETRAS_TEXTO,
  LETRAS_TITULO,
  MAX_EMOJIS,
  type Ajustes,
  type Diseno,
} from "@/lib/temas";

// "Personalización avanzada" (boceto Personalizar.dc.html). Plegada por
// defecto: la mayoría de anfitriones se queda con un estilo listo.
//
// Solo muestra opciones que se leen bien: los fondos van en dos grupos
// (claros y oscuros) y los colores de abajo combinan con TODOS los fondos
// del grupo elegido (contraste WCAG y sin pares que chocan, ver lib/temas.ts).
export function Personalizacion({
  diseno,
  nombreEstilo,
  onCambio,
  onFondo,
  onRestablecer,
}: {
  diseno: Diseno; // lo que se ve ahora (estilo + ajustes)
  nombreEstilo: string;
  onCambio: (cambio: Ajustes) => void;
  onFondo: (fondo: string) => void;
  onRestablecer: () => void;
}) {
  const [abierta, setAbierta] = useState(false);
  const permitidos = coloresPermitidos(diseno.fondo);
  const grupo = grupoDeFondo(diseno.fondo);
  const lleno = diseno.emojis.length >= MAX_EMOJIS;

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        aria-expanded={abierta}
        onClick={() => setAbierta(!abierta)}
        className="flex min-h-14 items-center justify-between rounded-xl border border-gray-300 px-4 font-bold hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-100"
      >
        <span>Personalización avanzada</span>
        <span aria-hidden className={`transition-transform ${abierta ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      {abierta && (
        <div className="flex flex-col gap-7">
          <Grupo
            titulo="Color de fondo"
            nota={
              grupo === "claros"
                ? "Los colores de abajo combinan con todos los fondos claros."
                : "Los colores de abajo combinan con todos los fondos oscuros."
            }
          >
            {(["claros", "oscuros"] as const).map((g) => (
              <div key={g} className="flex flex-col gap-1.5">
                <span className="text-sm text-gray-600">{g === "claros" ? "Claros" : "Oscuros"}</span>
                <div className="grid grid-cols-7 gap-2">
                  {FONDOS_POR_GRUPO[g].map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={c.nombre}
                      title={c.nombre}
                      aria-pressed={diseno.fondo === c.hex}
                      onClick={() => onFondo(c.hex)}
                      className={`h-11 rounded-lg border border-gray-300 ${marcado(diseno.fondo === c.hex)}`}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </Grupo>

          <Grupo titulo="Color de los títulos">
            <Muestras
              colores={permitidos.titulos}
              elegido={diseno.titulos}
              redondas={diseno.esquinas === "redondas"}
              onElegir={(hex) => onCambio({ titulos: hex as Ajustes["titulos"] })}
            />
          </Grupo>

          <Grupo titulo="Color del texto">
            <Muestras
              colores={permitidos.texto}
              elegido={diseno.texto}
              redondas={diseno.esquinas === "redondas"}
              onElegir={(hex) => onCambio({ texto: hex as Ajustes["texto"] })}
            />
          </Grupo>

          <Grupo titulo="Color de los botones" nota="La letra del botón (blanca u oscura) se elige sola.">
            <Muestras
              colores={permitidos.botones}
              elegido={diseno.botones}
              redondas={diseno.esquinas === "redondas"}
              onElegir={(hex) => onCambio({ botones: hex as Ajustes["botones"] })}
            />
          </Grupo>

          <Grupo titulo="Letra de los títulos">
            <div className="grid grid-cols-2 gap-2">
              {LETRAS_TITULO.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={diseno.letraTitulo === l.id}
                  onClick={() => onCambio({ letraTitulo: l.id })}
                  className={`min-h-12 rounded-lg border px-2 text-lg ${opcion(diseno.letraTitulo === l.id)}`}
                  style={{ fontFamily: fontFamily(l.id, "serif"), fontWeight: l.peso }}
                >
                  {l.nombre}
                </button>
              ))}
            </div>
          </Grupo>

          <Grupo titulo="Letra del texto">
            <div className="grid grid-cols-2 gap-2">
              {LETRAS_TEXTO.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={diseno.letraTexto === l.id}
                  onClick={() => onCambio({ letraTexto: l.id })}
                  className={`min-h-12 rounded-lg border px-2 ${opcion(diseno.letraTexto === l.id)}`}
                  style={{ fontFamily: fontFamily(l.id, "sans-serif") }}
                >
                  {l.nombre}
                </button>
              ))}
            </div>
          </Grupo>

          <Grupo titulo="Esquinas">
            <div className="grid grid-cols-2 gap-2">
              {(["redondas", "rectas"] as const).map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-pressed={diseno.esquinas === e}
                  onClick={() => onCambio({ esquinas: e })}
                  className={`min-h-12 border px-2 text-sm font-semibold ${opcion(diseno.esquinas === e)} ${
                    e === "redondas" ? "rounded-2xl" : "rounded-none"
                  }`}
                >
                  {e === "redondas" ? "Redondas" : "Rectas"}
                </button>
              ))}
            </div>
          </Grupo>

          <Grupo titulo="Emojis de fondo">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Elige hasta {MAX_EMOJIS}. Se reparten por toda la página.{" "}
              <strong>
                {diseno.emojis.length} de {MAX_EMOJIS}
              </strong>
            </p>
            <div className="grid grid-cols-6 gap-1.5">
              {EMOJIS.map(({ emoji, nombre }) => {
                const elegido = diseno.emojis.includes(emoji);
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={nombre}
                    title={nombre}
                    aria-pressed={elegido}
                    disabled={!elegido && lleno}
                    onClick={() =>
                      onCambio({
                        emojis: elegido ? diseno.emojis.filter((x) => x !== emoji) : [...diseno.emojis, emoji],
                      })
                    }
                    className={`h-12 rounded-lg border text-2xl disabled:opacity-35 ${opcion(elegido)}`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {CANTIDADES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={diseno.cantidad === c.id}
                  onClick={() => onCambio({ cantidad: c.id })}
                  className={`min-h-11 rounded-lg border px-1 text-sm font-semibold ${opcion(diseno.cantidad === c.id)}`}
                >
                  {c.nombre}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onCambio({ emojis: [] })}
                className={`min-h-11 rounded-lg border px-1 text-sm font-semibold ${opcion(false)}`}
              >
                Quitar
              </button>
            </div>
          </Grupo>

          <button type="button" onClick={onRestablecer} className="min-h-12 text-sm font-semibold underline">
            Volver al estilo {nombreEstilo} original
          </button>
        </div>
      )}
    </div>
  );
}

function Grupo({ titulo, nota, children }: { titulo: string; nota?: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 font-bold">{titulo}</legend>
      {children}
      {nota && <p className="text-xs text-gray-600 dark:text-gray-400">{nota}</p>}
    </fieldset>
  );
}

function Muestras({
  colores,
  elegido,
  redondas,
  onElegir,
}: {
  colores: readonly { hex: string; nombre: string }[];
  elegido: string;
  redondas: boolean;
  onElegir: (hex: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {colores.map((c) => (
        <button
          key={c.hex}
          type="button"
          aria-label={c.nombre}
          title={c.nombre}
          aria-pressed={elegido === c.hex}
          onClick={() => onElegir(c.hex)}
          className={`size-11 border border-gray-300 ${redondas ? "rounded-full" : "rounded-lg"} ${marcado(elegido === c.hex)}`}
          style={{ background: c.hex }}
        />
      ))}
    </div>
  );
}

// Anillo negro alrededor de lo elegido (como en el boceto).
const marcado = (si: boolean) =>
  si ? "ring-2 ring-gray-900 ring-offset-2 dark:ring-white dark:ring-offset-gray-950" : "";

const opcion = (si: boolean) =>
  si
    ? "border-2 border-gray-900 dark:border-white"
    : "border-gray-300 hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-100";
