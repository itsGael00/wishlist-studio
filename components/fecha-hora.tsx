"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { FieldError, fieldClass } from "@/components/ui";
import { formatearFecha, localInputToIso } from "@/lib/fechas";

// Selector de fecha y hora del evento en un solo calendario (issues #28 y #31).
// Es un componente propio (sin librerías). Desde dic 2026 ya no es una
// ventana que tapa la pantalla: se DESPLIEGA debajo del campo y empuja
// lo de abajo (diseño previo en plan/ajustes/diseno-previo.html):
//   - Izquierda: el calendario del mes, con flechas para cambiar de mes.
//     Tocar el nombre del mes muestra los 12 meses y el año.
//   - Derecha: la hora en tres ruedas como la alarma del iPhone (hora,
//     minutos, a.m./p.m.). En el celular va debajo del calendario.
//   - "Listo" guarda y cierra; "Cancelar" cierra sin cambiar nada.
// Todo son botones, así que en el celular nunca sale el teclado, y Enter
// no guarda el formulario. Manda "starts_at_date" (AAAA-MM-DD) y
// "starts_at_time" (HH:MM) en campos ocultos; el servidor los junta.

type Vista = "dias" | "meses";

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
const botonNormal = `${botonBase} hover:bg-gray-100`;
const botonElegido = `${botonBase} bg-gray-900 font-medium text-white`;

export function FechaHora({
  defaultValue,
  error,
}: {
  defaultValue?: string; // "2027-01-30T19:00"
  error?: string;
}) {
  const hoy = useSyncExternalStore(sinSuscripcion, hoyTexto, () => "");
  // Lo guardado (va en los campos ocultos del formulario).
  const [fecha, setFecha] = useState(defaultValue?.slice(0, 10) ?? "");
  const [hora, setHora] = useState(defaultValue?.slice(11, 16) ?? "");
  // Lo que se está eligiendo con el panel abierto (se guarda con "Listo").
  const [abierto, setAbierto] = useState(false);
  const [dia, setDia] = useState("");
  const [rueda, setRueda] = useState(a12(""));
  const [vista, setVista] = useState<Vista>("dias");
  // El mes que se está viendo (puede no ser el elegido).
  const [mesVisto, setMesVisto] = useState({ anio: 0, mes: 0 });
  const panelId = useId();

  function abrir() {
    const base = fecha || hoy || "2027-01-01";
    setMesVisto({ anio: Number(base.slice(0, 4)), mes: Number(base.slice(5, 7)) - 1 });
    setDia(fecha);
    setRueda(a12(hora));
    setVista("dias");
    setAbierto(true);
  }

  function listo() {
    if (dia) setFecha(dia);
    setHora(a24(rueda));
    setAbierto(false);
  }

  function moverMes(cuanto: number) {
    setMesVisto(({ anio, mes }) => {
      const total = anio * 12 + mes + cuanto;
      return { anio: Math.floor(total / 12), mes: total % 12 };
    });
  }

  // Días pasados no se pueden elegir (al editar, el que ya tenías sí).
  const esPasado = (texto: string) => !!hoy && texto < hoy && texto !== defaultValue?.slice(0, 10);
  const mesPasado = (anio: number, mes: number) =>
    !!hoy &&
    `${anio}-${dos(mes + 1)}` < hoy.slice(0, 7) &&
    `${anio}-${dos(mes + 1)}` !== defaultValue?.slice(0, 7);

  // Texto del campo: la fecha en palabras, o lo que falta.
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

  const diaElegido = dia ? dia.split("-").map(Number) : null;
  const flecha = "grid size-9 place-items-center rounded-lg text-xl hover:bg-gray-100 disabled:opacity-30";

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-medium">Fecha y hora * (hora de Monterrey)</legend>
      <input type="hidden" name="starts_at_date" value={fecha} />
      <input type="hidden" name="starts_at_time" value={hora} />
      <div>
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls={panelId}
          onClick={() => (abierto ? setAbierto(false) : abrir())}
          className={`${fieldClass(error)} flex items-center gap-2 text-left ${fecha ? "" : "text-gray-500"} ${
            abierto ? "rounded-b-none border-gray-900" : ""
          }`}
        >
          <span aria-hidden>📅</span>
          <span className="first-letter:uppercase">{resumen}</span>
          <span aria-hidden className={`ml-auto transition-transform ${abierto ? "rotate-180" : ""}`}>
            ▾
          </span>
        </button>

        {abierto && (
          <div
            id={panelId}
            // Escape cierra sin guardar, como "Cancelar".
            onKeyDown={(ev) => {
              if (ev.key === "Escape") setAbierto(false);
            }}
            className="grid gap-5 rounded-b-lg border border-t-0 border-gray-900 bg-white p-3 sm:grid-cols-[1.3fr_1fr] sm:p-4"
          >
            {/* Calendario */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label={vista === "dias" ? "Mes anterior" : "Año anterior"}
                  onClick={() =>
                    vista === "dias" ? moverMes(-1) : setMesVisto((v) => ({ ...v, anio: v.anio - 1 }))
                  }
                  className={flecha}
                >
                  ‹
                </button>
                <button
                  type="button"
                  // Tocar el mes cambia entre los días y la lista de meses.
                  onClick={() => setVista(vista === "dias" ? "meses" : "dias")}
                  className="rounded-lg px-2 py-1 font-semibold first-letter:uppercase hover:bg-gray-100"
                >
                  {vista === "dias" ? `${MESES_LARGO[mesVisto.mes]} ${mesVisto.anio}` : mesVisto.anio}
                </button>
                <button
                  type="button"
                  aria-label={vista === "dias" ? "Mes siguiente" : "Año siguiente"}
                  onClick={() =>
                    vista === "dias" ? moverMes(1) : setMesVisto((v) => ({ ...v, anio: v.anio + 1 }))
                  }
                  className={flecha}
                >
                  ›
                </button>
              </div>

              {vista === "meses" ? (
                <div className="grid grid-cols-3 gap-2">
                  {MESES.map((nombre, i) => {
                    const elegido = diaElegido?.[0] === mesVisto.anio && diaElegido?.[1] === i + 1;
                    return (
                      <button
                        key={nombre}
                        type="button"
                        disabled={mesPasado(mesVisto.anio, i)}
                        onClick={() => {
                          setMesVisto((v) => ({ ...v, mes: i }));
                          setVista("dias");
                        }}
                        className={elegido ? botonElegido : botonNormal}
                      >
                        {nombre}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-0.5 text-center">
                  {SEMANA.map((d, i) => (
                    <span key={i} className="py-1 text-xs text-gray-500">
                      {d}
                    </span>
                  ))}
                  {casillasDelMes(mesVisto.anio, mesVisto.mes).map((n, i) => {
                    if (n === null) return <span key={i} />;
                    const texto = `${mesVisto.anio}-${dos(mesVisto.mes + 1)}-${dos(n)}`;
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={esPasado(texto)}
                        aria-pressed={texto === dia}
                        onClick={() => setDia(texto)}
                        className={texto === dia ? botonElegido : botonNormal}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Hora */}
            <div className="flex flex-col gap-2">
              <span className="font-semibold">Hora</span>
              <div className="relative grid grid-cols-3">
                {/* La franja del centro marca lo elegido */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 rounded-lg bg-gray-100"
                  style={{ top: 2 * ALTO, height: ALTO }}
                />
                <Rueda
                  etiqueta="Hora"
                  opciones={HORAS}
                  valor={rueda.hora}
                  onCambio={(h) => setRueda((r) => ({ ...r, hora: h }))}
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
            </div>

            <div className="flex items-center justify-end gap-2 sm:col-span-2">
              {!dia && <span className="mr-auto text-sm text-gray-600">Elige un día</span>}
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:border-gray-900"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={listo}
                disabled={!dia}
                className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
              >
                Listo
              </button>
            </div>
          </div>
        )}
      </div>
      <FieldError message={error} />
    </fieldset>
  );
}
