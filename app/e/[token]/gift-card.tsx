"use client";

import { useActionState, useState } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { FormMessage, FieldError, fieldClass } from "@/components/ui";
import { formatearPrecio } from "@/lib/precios";
import type { GuestGift } from "@/lib/invitado";
import type { GuestFormState } from "./actions";
import { conservarDatos } from "@/lib/conservar-datos";
import { botonChicoInv, botonInv, suaveInv, tarjetaInv } from "./estilos";

// Un regalo en la vista del invitado. Es "client" porque el botón
// "Lo aparto" abre un mini formulario para escribir el nombre.
export function GiftCard({
  gift,
  defaultName,
  reserve,
  cancel,
}: {
  gift: GuestGift;
  defaultName: string;
  reserve: (prev: GuestFormState, formData: FormData) => Promise<GuestFormState>;
  cancel: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(reserve, {});
  const e = state.fieldErrors ?? {}; // errores por campo

  return (
    <li
      className={`${tarjetaInv} flex flex-col gap-3 border-2 ${
        gift.mine ? "border-inv-boton" : "border-transparent"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-lg font-semibold break-words ${gift.reserved && !gift.mine ? "line-through opacity-60" : ""}`}>
            {gift.name}
          </p>
          {gift.price_estimate !== null && (
            <p className={`text-sm ${suaveInv}`}>
              Aprox. {formatearPrecio(gift.price_estimate)}
            </p>
          )}
          {gift.suggested && (
            <p className={`text-xs ${suaveInv}`}>✨ Sugerido por un invitado</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
            gift.mine
              ? "bg-inv-boton text-inv-boton-letra"
              : gift.reserved
                ? "border border-inv-texto/30"
                : "bg-green-100 text-green-800"
          }`}
        >
          {gift.mine ? "Lo apartaste tú" : gift.reserved ? "Ya apartado" : "Disponible"}
        </span>
      </div>

      {gift.description && (
        <p className="text-sm break-words whitespace-pre-line">{gift.description}</p>
      )}
      {gift.store_url && (
        <a href={gift.store_url} target="_blank" rel="noopener noreferrer" className="self-start text-sm font-semibold text-inv-titulos underline">
          Ver en tienda
        </a>
      )}

      {/* Mensaje de la última acción (por ejemplo "alguien te ganó"). */}
      <FormMessage error={state.error} message={gift.mine ? state.message : undefined} />

      {gift.mine && (
        <form action={cancel}>
          <ConfirmButton
            question={`¿Cancelar tu apartado de "${gift.name}"? Otra persona podrá apartarlo.`}
            className={botonChicoInv}
          >
            Cancelar mi apartado
          </ConfirmButton>
        </form>
      )}

      {!gift.reserved && !open && (
        <button type="button" className={botonInv} onClick={() => setOpen(true)}>
          Lo aparto 🎁
        </button>
      )}

      {!gift.reserved && open && (
        <form noValidate action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Tu nombre</span>
            <input
              name="name"
              required
              maxLength={80}
              defaultValue={defaultName}
              autoComplete="name"
              placeholder="Como te conoce el festejado"
              className={fieldClass(e.name)}
              aria-invalid={!!e.name}
            />
            <FieldError message={e.name} />
          </label>
          <p className={`text-xs ${suaveInv}`}>
            Los demás invitados no verán tu nombre, solo que ya está apartado.
          </p>
          <div className="flex gap-2">
            <button type="submit" disabled={pending} className={`${botonInv} flex-1`}>
              {pending ? "Apartando…" : "Confirmar"}
            </button>
            <button type="button" className={botonChicoInv} onClick={() => setOpen(false)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </li>
  );
}
