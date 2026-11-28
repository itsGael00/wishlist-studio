"use client";

import { startTransition, type FormEvent } from "react";

// React 19 "reinicia" un <form action={...}> cuando la acción termina:
// vuelve cada campo a su valor inicial, aunque la acción haya fallado.
// Por eso se borraba lo que escribiste al salir un error y el checkbox de
// "Permitir acompañantes" se veía desmarcado después de guardar (issue #16).
//
// Úsalo junto con action:
//   <form action={formAction} onSubmit={conservarDatos(formAction)}>
// Con JavaScript, onSubmit manda los datos sin reiniciar el formulario.
// Sin JavaScript, el navegador usa action y el formulario sigue funcionando.
export function conservarDatos(formAction: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); // React ya no corre su envío (ni su reinicio)
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
    // startTransition hace que "pending" de useActionState siga funcionando.
    startTransition(() => formAction(formData));
  };
}
