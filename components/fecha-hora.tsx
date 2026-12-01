"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FieldError, fieldClass } from "@/components/ui";
import { formatearFecha, localInputToIso } from "@/lib/fechas";

// Selector de fecha y hora del evento en un solo calendario (issues #28 y #31).
// Es un componente propio (sin librerías) que se abre en una ventana:
//   1. Mes y año: flechas para el año y una cuadrícula con los 12 meses.
//   2. Día: el calendario de ese mes.
//   3. Hora: tres ruedas como la alarma del iPhone (hora, minutos, a.m./p.m.)
//      que se giran deslizando hacia arriba o abajo; "Listo" cierra.
// Todo son botones, así que en el celular nunca sale el teclado, y Enter
// no guarda el formulario. Manda "starts_at_date" (AAAA-MM-DD) y
// "starts_at_time" (HH:MM) en campos ocultos; el servidor los junta.

type Paso = "mes" | "dia" | "hora";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGO = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const SEMANA = ["L", "M", "M", "J", "V", "S", "D"];
const HORAS = Array.from({ length: 12 }, (_, i) => String(i + 1)); // 1 a 12
const MINUTOS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0")); // de 5 en 5
const AM_PM = ["a.m.", "p.m."];

const dos = (n: number) => String(n).padStart(2, "0");

// "Hoy" solo se lee en el navegador (en el servidor la página se arma sin fecha).
const sinSuscripcion = () => () => {};
function hoyTexto() {
  const d = new Date();
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

// Las casillas del mes: espacios vacíos al inicio para que el 1 caiga en su día
// (la semana empieza en lunes), y luego 1, 2, 3...
function casillasDelMes(anio: number, mes: number) {
  const total = new Date(anio, mes + 1, 0).getDate();
  const vacios = (new Date(anio, mes, 1).getDay() + 6) % 7;
  return [...Array<null>(vacios).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
}

// Una rueda que se gira deslizando hacia arriba o abajo, como la alarma del
// iPhone. Es una lista con scroll que "se imanta" (scroll-snap) a cada
// opción; la que queda en la franja del centro es la elegida.
const ALTO = 40; // alto de cada opción en px
const VISIBLES = 5; // opciones que se ven a la vez (la del centro es la elegida)

function Rueda({
  opciones,
  valor,
  onCambio,
  etiqueta,
}: {
  opciones: string[];
  valor: string;
  onCambio: (v: string) => void;
  etiqueta: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const indice = Math.max(0, opciones.indexOf(valor));

  // Al abrir, la rueda empieza en el valor actual.
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = indice * ALTO;
    // solo al montar: después la mueve el dedo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cuando el dedo suelta y la rueda se detiene, leemos qué opción quedó al centro.
  function alGirar() {
    clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const i = Math.min(opciones.length - 1, Math.max(0, Math.round(el.scrollTop / ALTO)));
      if (opciones[i] !== valor) onCambio(opciones[i]);
    }, 80);
  }

  // Tocar una opción también la lleva al centro.
  function irA(i: number) {
    ref.current?.scrollTo({ top: i * ALTO, behavior: "smooth" });
  }

  const relleno = ((VISIBLES - 1) / 2) * ALTO;
  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={etiqueta}
      onScroll={alGirar}
      className="relative z-10 snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ height: VISIBLES * ALTO, paddingTop: relleno, paddingBottom: relleno }}
    >
      {opciones.map((o, i) => (
        <button
          key={o}
          type="button"
          role="option"
          aria-selected={i === indice}
          onClick={() => irA(i)}
          className={`flex w-full snap-center items-center justify-center text-lg transition-opacity ${
            i === indice ? "font-semibold opacity-100" : "opacity-40"
          }`}
          style={{ height: ALTO }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

// "19:05" ⇄ { hora: "7", minutos: "05", ampm: "p.m." }
function a12(hhmm: string) {
  const [h, m] = (hhmm || "19:00").split(":").map(Number);
  const minutos = dos(Math.min(55, Math.round(m / 5) * 5));
  return { hora: String(h % 12 === 0 ? 12 : h % 12), minutos, ampm: h < 12 ? "a.m." : "p.m." };
}
function a24({ hora, minutos, ampm }: { hora: string; minutos: string; ampm: string }) {
  const h = (Number(hora) % 12) + (ampm === "p.m." ? 12 : 0);
  return `${dos(h)}:${minutos}`;
}

const botonBase = "rounded-lg py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30";
const botonNormal = `${botonBase} hover:bg-gray-100 dark:hover:bg-gray-800`;
const botonElegido = `${botonBase} bg-gray-900 font-medium text-white dark:bg-white dark:text-gray-900`;

export function FechaHora({
  defaultValue,
  error,
}: {
  defaultValue?: string; // "2027-01-30T19:00"
  error?: string;
}) {
  const hoy = useSyncExternalStore(sinSuscripcion, hoyTexto, () => "");
  const [fecha, setFecha] = useState(defaultValue?.slice(0, 10) ?? "");
  const [hora, setHora] = useState(defaultValue?.slice(11, 16) ?? "");
  const [paso, setPaso] = useState<Paso>("mes");
  // El mes que se está viendo en el calendario (puede no ser el elegido).
  const [vista, setVista] = useState({ anio: 0, mes: 0 });
  const [rueda, setRueda] = useState(a12(""));
  const dialogRef = useRef<HTMLDialogElement>(null);

  function abrir() {
    const base = fecha || hoy || "2027-01-01";
    setVista({ anio: Number(base.slice(0, 4)), mes: Number(base.slice(5, 7)) - 1 });
    setRueda(a12(hora));
    setPaso("mes");
    dialogRef.current?.showModal();
  }

  function cerrar() {
    dialogRef.current?.close();
  }

  function elegirMes(mes: number) {
    setVista((v) => ({ ...v, mes }));
    setPaso("dia");
  }

  function elegirDia(dia: number) {
    setFecha(`${vista.anio}-${dos(vista.mes + 1)}-${dos(dia)}`);
    setPaso("hora");
  }

  function listoHora() {
    setHora(a24(rueda));
    cerrar();
  }

  // Días pasados no se pueden elegir (al editar, el que ya tenías sí).
  const esPasado = (texto: string) => !!hoy && texto < hoy && texto !== defaultValue?.slice(0, 10);
  const mesPasado = (anio: number, mes: number) =>
    !!hoy &&
    `${anio}-${dos(mes + 1)}` < hoy.slice(0, 7) &&
    `${anio}-${dos(mes + 1)}` !== defaultValue?.slice(0, 7);

  // Texto del botón: la fecha en palabras, o lo que falta.
  let resumen = "Elige fecha y hora";
  if (fecha && hora) {
    try {
      resumen = formatearFecha(localInputToIso(`${fecha}T${hora}`));
    } catch {
      resumen = `${fecha} ${hora}`;
    }
  } else if (fecha) {
    const [a, m, d] = fecha.split("-").map(Number);
    resumen = `${d} de ${MESES_LARGO[m - 1]} de ${a} · falta la hora`;
  }

  const fechaElegida = fecha ? fecha.split("-").map(Number) : null;

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-medium">Fecha y hora * (hora de Monterrey)</legend>
      <input type="hidden" name="starts_at_date" value={fecha} />
      <input type="hidden" name="starts_at_time" value={hora} />
      <button
        type="button"
        onClick={abrir}
        className={`${fieldClass(error)} flex items-center gap-2 text-left ${fecha ? "" : "text-gray-500"}`}
      >
        <span aria-hidden>📅</span>
        <span className="first-letter:uppercase">{resumen}</span>
      </button>
      <FieldError message={error} />

      <dialog
        ref={dialogRef}
        // Tocar el fondo oscuro la cierra (lo que ya elegiste se queda).
        onClick={(ev) => {
          if (ev.target === dialogRef.current) cerrar();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/50 dark:bg-gray-900 dark:text-gray-100"
      >
        <div className="flex flex-col gap-3 p-4">
          {/* Migas: puedes regresar a un paso anterior */}
          <div className="flex items-center gap-1 text-sm">
            <button
              type="button"
              onClick={() => setPaso("mes")}
              className="font-semibold"
            >
              {paso === "mes" ? "Mes y año" : `${MESES_LARGO[vista.mes]} ${vista.anio}`}
            </button>
            {paso !== "mes" && (
              <>
                <span className="text-gray-400">›</span>
                <button
                  type="button"
                  onClick={() => setPaso("dia")}
                  className="font-semibold"
                >
                  {paso === "dia" ? "Día" : fecha.slice(8, 10).replace(/^0/, "")}
                </button>
              </>
            )}
            {paso === "hora" && (
              <>
                <span className="text-gray-400">›</span>
                <span className="font-semibold">Hora</span>
              </>
            )}
            <button
              type="button"
              onClick={cerrar}
              aria-label="Cerrar"
              className="ml-auto px-2 text-lg leading-none text-gray-500"
            >
              ×
            </button>
          </div>

          {paso === "mes" && (
            <>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Año anterior"
                  onClick={() => setVista((v) => ({ ...v, anio: v.anio - 1 }))}
                  className="px-3 py-1 text-lg"
                >
                  ‹
                </button>
                <span className="font-semibold">{vista.anio}</span>
                <button
                  type="button"
                  aria-label="Año siguiente"
                  onClick={() => setVista((v) => ({ ...v, anio: v.anio + 1 }))}
                  className="px-3 py-1 text-lg"
                >
                  ›
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MESES.map((nombre, i) => {
                  const elegido = fechaElegida?.[0] === vista.anio && fechaElegida?.[1] === i + 1;
                  return (
                    <button
                      key={nombre}
                      type="button"
                      disabled={mesPasado(vista.anio, i)}
                      onClick={() => elegirMes(i)}
                      className={elegido ? botonElegido : botonNormal}
                    >
                      {nombre}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {paso === "dia" && (
            <div className="grid grid-cols-7 gap-1 text-center">
              {SEMANA.map((d, i) => (
                <span key={i} className="py-1 text-xs text-gray-500">
                  {d}
                </span>
              ))}
              {casillasDelMes(vista.anio, vista.mes).map((dia, i) => {
                if (dia === null) return <span key={i} />;
                const texto = `${vista.anio}-${dos(vista.mes + 1)}-${dos(dia)}`;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={esPasado(texto)}
                    onClick={() => elegirDia(dia)}
                    className={texto === fecha ? botonElegido : botonNormal}
                  >
                    {dia}
                  </button>
                );
              })}
            </div>
          )}

          {paso === "hora" && (
            <>
              <div className="relative grid grid-cols-3">
                {/* La franja del centro marca lo elegido */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 rounded-lg bg-gray-100 dark:bg-gray-800"
                  style={{ top: 2 * ALTO, height: ALTO }}
                />
                <Rueda
                  etiqueta="Hora"
                  opciones={HORAS}
                  valor={rueda.hora}
                  onCambio={(hora) => setRueda((r) => ({ ...r, hora }))}
                />
                <Rueda
                  etiqueta="Minutos"
                  opciones={MINUTOS}
                  valor={rueda.minutos}
                  onCambio={(minutos) => setRueda((r) => ({ ...r, minutos }))}
                />
                <Rueda
                  etiqueta="a.m. o p.m."
                  opciones={AM_PM}
                  valor={rueda.ampm}
                  onCambio={(ampm) => setRueda((r) => ({ ...r, ampm }))}
                />
              </div>
              <button
                type="button"
                onClick={listoHora}
                className="rounded-lg bg-gray-900 py-2 font-medium text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
              >
                Listo
              </button>
            </>
          )}
        </div>
      </dialog>
    </fieldset>
  );
}
