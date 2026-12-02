import Link from "next/link";
import { Invitacion } from "@/components/invitacion";
import { buttonClass } from "@/components/ui";
import { disenoFinal, ESTILOS, ESTILOS_IDS } from "@/lib/temas";

// Página de inicio (antes decía "Hola mundo"). Es estática: no lee la
// sesión ni la base de datos, así que carga al instante.
// Estilo neutro como el panel; solo las 4 muestras usan el diseño de cada estilo.

const PASOS = [
  { emoji: "🎁", titulo: "Arma tu lista", texto: "Agrega los regalos que te gustaría recibir, con precio y link de la tienda." },
  { emoji: "🔗", titulo: "Comparte el link", texto: "Tus invitados entran con un link y un código. No necesitan crear cuenta." },
  { emoji: "✅", titulo: "Sin regalos repetidos", texto: "Cada quien aparta un regalo, confirma si va y hasta puede sugerir otro." },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-14 px-5 py-12 sm:py-20">
      <section className="flex flex-col items-center gap-5 text-center">
        <p className="text-sm font-semibold tracking-wide text-gray-600 dark:text-gray-400">WishListStudio 🎁</p>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          La mesa de regalos de tu evento, en un link
        </h1>
        <p className="max-w-xl text-lg text-balance text-gray-600 dark:text-gray-400">
          Cumpleaños, bodas, baby showers… Tus invitados ven tu lista, apartan un regalo y confirman
          su asistencia desde el celular.
        </p>
        <div className="flex w-full max-w-sm flex-col gap-3 sm:flex-row">
          <Link href="/registro" className={`${buttonClass} flex-1 py-3 text-center`}>
            Crear mi evento
          </Link>
          <Link
            href="/login"
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-center font-medium hover:border-gray-900 dark:border-gray-700 dark:hover:border-gray-100"
          >
            Ya tengo cuenta
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-center text-xl font-semibold">Elige el estilo de tu invitación</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ESTILOS_IDS.map((id) => (
            <li key={id} className="flex">
              <Invitacion
                diseno={{ ...disenoFinal(id, {}), cantidad: "pocos" }}
                semilla={id}
                fijo={false}
                className="min-h-36 justify-end gap-2 overflow-hidden rounded-2xl border border-gray-200 p-3 dark:border-gray-800"
              >
                <div className="flex flex-col gap-2 rounded-inv-tarjeta bg-inv-tarjeta p-3">
                  <p className="font-inv-titulo text-xl leading-tight text-inv-titulos">{ESTILOS[id].nombre}</p>
                  <span className="self-start rounded-inv-boton bg-inv-boton px-3 py-1 text-xs font-semibold text-inv-boton-letra">
                    Lo aparto
                  </span>
                </div>
              </Invitacion>
            </li>
          ))}
        </ul>
        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          Y si quieres, cambia colores, letras y emojis de fondo.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-center text-xl font-semibold">Cómo funciona</h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {PASOS.map((paso, i) => (
            <li key={paso.titulo} className="flex flex-col gap-1.5 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <span aria-hidden className="text-2xl">
                {paso.emoji}
              </span>
              <p className="font-semibold">
                {i + 1}. {paso.titulo}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
