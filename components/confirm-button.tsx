"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";

// Botón de enviar que pregunta "¿seguro?" antes de mandar el formulario.
// Va dentro de un <form action={...}>; si cancelas, no se envía nada.
//
// Antes usaba window.confirm (la ventanita gris del navegador). Ahora es
// una ventana propia de la app (issue #18) hecha con <dialog>, que el
// navegador ya sabe mostrar encima de todo y cerrar con la tecla Esc.
export function ConfirmButton({
  children,
  question,
  title = "¿Estás seguro?",
  confirmLabel = "Sí, continuar",
  className,
}: {
  children: React.ReactNode;
  question: string;
  title?: string;
  confirmLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function confirmar() {
    dialogRef.current?.close();
    // Ahora sí mandamos el formulario del botón (sin volver a preguntar).
    buttonRef.current?.form?.requestSubmit(buttonRef.current);
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="submit"
        disabled={pending}
        className={className}
        onClick={(e) => {
          e.preventDefault(); // primero preguntamos
          dialogRef.current?.showModal();
        }}
      >
        {children}
      </button>

      <dialog
        ref={dialogRef}
        // Tocar fuera de la ventana (el fondo oscuro) la cierra.
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/50 dark:bg-gray-900 dark:text-gray-100"
      >
        <div className="flex flex-col gap-4 p-5">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">{question}</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:border-gray-900 dark:hover:border-gray-100 dark:border-gray-700"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmar}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
