import type { CSSProperties, ReactNode } from "react";
import { fontFamily } from "@/lib/letras-invitacion";
import { CANTIDADES, esFondoOscuro, letraBoton, pesoTitulo, type Diseno } from "@/lib/temas";

// El "marco" de la invitación: pone el fondo, los colores, las letras,
// las esquinas y los emojis del estilo del evento. Todo lo que va
// adentro usa esos valores con las clases bg-inv-*, text-inv-*,
// font-inv-* y rounded-inv-* (definidas en app/globals.css).
//
// Cómo funciona: los colores viajan como VARIABLES CSS (--inv-fondo,
// --inv-titulos...). Así, un mismo componente se ve distinto según el
// estilo, sin cambiar sus clases. Lo usan la vista del invitado y, en la
// PR 4, la vista previa del panel.
export function Invitacion({
  diseno,
  semilla,
  className = "",
  fijo = true,
  children,
}: {
  diseno: Diseno;
  semilla: string; // para que los emojis queden siempre en el mismo lugar
  className?: string;
  // true: los emojis se quedan fijos en la pantalla al hacer scroll (página
  // del invitado). false: se quedan dentro del cuadro (vista previa del panel).
  fijo?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-invitacion
      style={variablesCss(diseno)}
      className={`relative isolate flex flex-1 flex-col bg-inv-fondo font-inv-texto text-inv-texto ${className}`}
    >
      <EmojisDeFondo diseno={diseno} semilla={semilla} fijo={fijo} />
      {children}
    </div>
  );
}

export function variablesCss(d: Diseno): CSSProperties {
  const oscuro = esFondoOscuro(d.fondo);
  const redondas = d.esquinas === "redondas";
  return {
    "--inv-fondo": d.fondo,
    "--inv-titulos": d.titulos,
    "--inv-texto": d.texto,
    "--inv-boton": d.botones,
    "--inv-boton-letra": letraBoton(d.botones),
    // Tarjetas casi opacas encima del fondo (y de los emojis).
    "--inv-tarjeta": oscuro ? "rgb(20 20 20 / 0.82)" : "rgb(255 255 255 / 0.95)",
    "--inv-letra-titulo": fontFamily(d.letraTitulo, "serif"),
    "--inv-peso-titulo": String(pesoTitulo(d.letraTitulo)),
    "--inv-letra-texto": fontFamily(d.letraTexto, "sans-serif"),
    "--inv-radio-tarjeta": redondas ? "16px" : "2px",
    "--inv-radio-boton": redondas ? "999px" : "4px",
    "--inv-radio-campo": redondas ? "10px" : "2px",
    colorScheme: oscuro ? "dark" : "light",
  } as CSSProperties;
}

// Emojis repartidos en una cuadrícula (uno por celda) y movidos un poco al
// azar dentro de su celda, como en el boceto. El "azar" sale de la semilla
// (el link del evento), así el servidor y el navegador dibujan lo mismo y
// no brincan al recargar. Quedan fijos detrás mientras haces scroll.
function EmojisDeFondo({ diseno, semilla, fijo }: { diseno: Diseno; semilla: string; fijo: boolean }) {
  if (diseno.emojis.length === 0) return null;
  const cantidad = CANTIDADES.find((c) => c.id === diseno.cantidad) ?? CANTIDADES[1];
  const azar = numerosAlAzar(semilla);
  const { columnas, filas } = cantidad;
  const n = diseno.emojis.length;

  const lista = [];
  for (let fila = 0; fila < filas; fila++) {
    for (let col = 0; col < columnas; col++) {
      const x = (col + 0.5 + (azar() - 0.5) * 0.55) * (100 / columnas);
      const y = (fila + 0.5 + (azar() - 0.5) * 0.55) * (100 / filas);
      const giro = Math.round(azar() * 40 - 20);
      const tamano = 20 + Math.round(azar() * 10);
      // Evita que el mismo emoji quede junto a su vecino.
      const emoji = diseno.emojis[(n <= 2 ? col + fila : col + fila * 2) % n];
      lista.push(
        <span
          key={`${fila}-${col}`}
          className="absolute -translate-x-1/2 -translate-y-1/2 leading-none"
          style={{ left: `${x}%`, top: `${y}%`, fontSize: tamano, transform: `rotate(${giro}deg)` }}
        >
          {emoji}
        </span>,
      );
    }
  }

  return (
    <div
      aria-hidden
      className={`pointer-events-none ${fijo ? "fixed" : "absolute"} inset-0 -z-10 overflow-hidden opacity-[0.38] select-none`}
    >
      {lista}
    </div>
  );
}

// Números "al azar" que siempre salen iguales para la misma semilla (mulberry32).
function numerosAlAzar(semilla: string) {
  let a = 0;
  for (let i = 0; i < semilla.length; i++) a = (Math.imul(31, a) + semilla.charCodeAt(i)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
