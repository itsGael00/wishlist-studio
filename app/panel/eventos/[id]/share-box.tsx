"use client";

import { useState } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { buttonClass } from "@/components/ui";

const smallButton =
  "rounded border border-gray-300 px-3 py-1 text-sm hover:border-gray-900 dark:hover:border-gray-100 dark:border-gray-700";

// Caja para compartir: link permanente + código vigente, con botones de copiar.
export function ShareBox({
  link,
  code,
  codeRequired,
  eventTitle,
  regenerate,
  unpublish,
}: {
  link: string;
  code: string; // ya formateado: "K7P-2XZ"
  codeRequired: boolean; // false = "Pedir código de acceso" apagado (Configuración)
  eventTitle: string;
  regenerate: () => Promise<void>;
  unpublish: () => Promise<void>;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  const message =
    `¡Te invito a ${eventTitle}! 🎁\n` +
    `Aquí puedes confirmar tu asistencia y ver la mesa de regalos:\n${link}` +
    (codeRequired ? `\nCódigo de acceso: ${code}` : "");

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied("error");
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/40">
      <h2 className="text-lg font-semibold">Compartir con tus invitados</h2>

      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium">Link del evento (nunca cambia)</span>
        <div className="flex flex-wrap items-center gap-2">
          <code className="min-w-0 flex-1 break-all rounded bg-white px-2 py-1 text-sm dark:bg-gray-900">
            {link}
          </code>
          <button type="button" className={smallButton} onClick={() => copy(link, "link")}>
            {copied === "link" ? "¡Copiado!" : "Copiar"}
          </button>
        </div>
      </div>

      {codeRequired ? (
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Código de acceso vigente</span>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded bg-white px-3 py-1 font-mono text-2xl tracking-widest dark:bg-gray-900">
              {code}
            </code>
            <button type="button" className={smallButton} onClick={() => copy(code, "code")}>
              {copied === "code" ? "¡Copiado!" : "Copiar"}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-600">
          Tu evento no pide código: con el link basta para entrar. Puedes cambiarlo en Configuración.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
        >
          Enviar por WhatsApp
        </a>
        <button type="button" className={smallButton} onClick={() => copy(message, "message")}>
          {copied === "message" ? "¡Copiado!" : "Copiar mensaje completo"}
        </button>
      </div>
      {copied === "error" && (
        <p className="text-sm text-red-600">No se pudo copiar. Selecciona el texto y cópialo a mano.</p>
      )}

      {codeRequired && (
        <form action={regenerate} className="border-t border-gray-200 pt-3 dark:border-gray-800">
          <ConfirmButton
            question={
              "¿Generar un código nuevo?\n\n" +
              "El código actual dejará de funcionar al instante. " +
              "Los invitados que ya apartaron un regalo o confirmaron asistencia seguirán entrando sin escribirlo; " +
              "los demás necesitarán el código nuevo. El link no cambia."
            }
            className={smallButton}
          >
            Generar código nuevo
          </ConfirmButton>
          <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
            Úsalo si el código llegó a alguien que no debía tenerlo.
          </p>
        </form>
      )}

      <form action={unpublish}>
        <ConfirmButton
          title="¿Regresar a borrador?"
          question={
            "Mientras sea borrador, nadie podrá entrar: quien abra el link verá “Muy pronto”.\n\n" +
            "No se borra nada: regalos, apartados y confirmaciones se quedan como están. " +
            "Cuando lo vuelvas a publicar, el link y el código siguen siendo los mismos."
          }
          confirmLabel="Sí, pausar"
          className="text-xs text-gray-600 underline dark:text-gray-400"
        >
          Regresar a borrador (pausar el evento)
        </ConfirmButton>
      </form>
    </section>
  );
}
