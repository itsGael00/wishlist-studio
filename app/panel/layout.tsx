import Link from "next/link";
import { signOut } from "@/app/auth/actions";

// Marco común de todas las páginas del panel del anfitrión.
export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-gray-200 bg-white/60 px-4 py-3 sm:px-6">
        <Link href="/panel" className="text-lg font-bold">
          WishListStudio 🎁
        </Link>
        <form action={signOut}>
          {/* Ícono de puerta con flecha. aria-label lo lee el lector de
              pantalla y el globito (group-hover) aparece al pasar el mouse. */}
          <button
            type="submit"
            aria-label="Cerrar sesión"
            className="group relative grid size-11 place-items-center rounded-full border border-gray-200 bg-white hover:border-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            <span className="pointer-events-none absolute top-12 right-0 z-20 rounded-md bg-gray-900 px-2.5 py-1 text-xs whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Cerrar sesión
            </span>
          </button>
        </form>
      </header>
      <div className="mx-auto w-full max-w-2xl flex-1 p-6">{children}</div>
    </div>
  );
}
