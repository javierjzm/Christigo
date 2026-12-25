/**
 * La web de antes, con cuentas, lecturas y Stripe, está cerrada: el producto es la app móvil.
 * Con WEB_APP=1 vuelve a abrirse, por si hace falta o para sus tests.
 */
export const webOpen = () => process.env.WEB_APP === "1";

/** Lo que cualquiera puede ver con la web cerrada. */
export const PUBLIC_PAGES = ["/", "/ayuda", "/privacidad", "/recuperar", "/restablecer", "/confirmado"];

/** Quién responde de los datos. Va en el servidor y no en el código, porque el repositorio es público. */
export function legalOwner() {
  const { LEGAL_NAME: name, LEGAL_ID: id, LEGAL_ADDRESS: address } = process.env;
  return name ? [name, id, address].filter(Boolean).join(", ") : null;
}
