import {
  Cormorant_Garamond,
  DM_Serif_Display,
  Fredoka,
  Lora,
  Montserrat,
  Nunito_Sans,
  Pacifico,
  Playfair_Display,
  Poppins,
  Work_Sans,
} from "next/font/google";

// Las letras de la invitación (las listas de lib/temas.ts).
//
// next/font las descarga AL COMPILAR y las sirve desde nuestro propio
// sitio: el invitado no se conecta a Google.
// preload: false → el navegador solo baja las 1 o 2 letras que el estilo
// del evento usa de verdad, no las 11.
// Inter no está aquí: ya la carga app/layout.tsx para toda la app.

// (next/font pide las opciones escritas completas en cada llamada: no se
// pueden poner en una variable y repartir con "...".)
const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", preload: false, weight: ["600"] });
const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false, weight: ["600"] });
const fredoka = Fredoka({ subsets: ["latin"], display: "swap", preload: false, weight: ["700"] });
const pacifico = Pacifico({ subsets: ["latin"], display: "swap", preload: false, weight: ["400"] });
const dmSerif = DM_Serif_Display({ subsets: ["latin"], display: "swap", preload: false, weight: ["400"] });
const montserrat = Montserrat({ subsets: ["latin"], display: "swap", preload: false, weight: ["700"] });
const poppins = Poppins({ subsets: ["latin"], display: "swap", preload: false, weight: ["600"] });
const nunitoSans = Nunito_Sans({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "600", "700"] });
const lora = Lora({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "600", "700"] });
const workSans = Work_Sans({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "600", "700"] });

// Nombre de la lista → el "font-family" que hay que poner en el CSS.
const LETRAS: Record<string, string> = {
  "Cormorant Garamond": cormorant.style.fontFamily,
  "Playfair Display": playfair.style.fontFamily,
  Fredoka: fredoka.style.fontFamily,
  Pacifico: pacifico.style.fontFamily,
  "DM Serif Display": dmSerif.style.fontFamily,
  Montserrat: montserrat.style.fontFamily,
  Poppins: poppins.style.fontFamily,
  "Nunito Sans": nunitoSans.style.fontFamily,
  Inter: "var(--font-inter)",
  Lora: lora.style.fontFamily,
  "Work Sans": workSans.style.fontFamily,
};

export function fontFamily(letra: string, respaldo: "serif" | "sans-serif") {
  return `${LETRAS[letra] ?? "var(--font-inter)"}, ${respaldo}`;
}
