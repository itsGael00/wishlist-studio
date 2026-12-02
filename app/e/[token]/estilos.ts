// Clases de la vista del invitado. Usan los colores del estilo del evento
// (variables que pone <Invitacion>, ver components/invitacion.tsx).
// El panel del anfitrión sigue usando components/ui.tsx (neutro).

// Botón principal: color de botones del estilo; la letra (blanca u oscura) se elige sola.
export const botonInv =
  "rounded-inv-boton bg-inv-boton px-5 py-2.5 font-semibold text-inv-boton-letra transition hover:brightness-110 disabled:opacity-60";

// Botón secundario chico (Cancelar, Cambiar mi respuesta...).
export const botonChicoInv =
  "rounded-inv-boton border border-inv-texto/30 px-4 py-2 text-sm hover:border-inv-boton";

// Tarjeta casi opaca encima del fondo (y de los emojis).
export const tarjetaInv = "rounded-inv-tarjeta bg-inv-tarjeta p-5 shadow-sm";

// Títulos de sección ("Mesa de regalos", "Confirma tu asistencia").
export const tituloInv = "font-inv-titulo text-2xl leading-tight text-inv-titulos";

// Texto secundario (más suave que el normal, pero legible).
export const suaveInv = "text-inv-texto/75";
