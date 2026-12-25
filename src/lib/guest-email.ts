/** Los dominios terminados en ".invalid" no existen ni pueden existir (RFC 2606): nunca saldrá un correo hacia ellos. */
export const GUEST_DOMAIN = "sin-correo.invalid";
export const isGuest = (user: { email: string }) => user.email.endsWith(`@${GUEST_DOMAIN}`);
