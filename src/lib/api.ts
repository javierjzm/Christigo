import { getAuth } from "./auth";
import { isPremium } from "./billing";
import { findProfile } from "./member";
import { getSubscription } from "./session";

/** Error con código estable: la app móvil decide el texto que muestra. */
export class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

export async function apiUser(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) throw new ApiError(401, "unauthorized");
  const [profile, subscription] = await Promise.all([findProfile(session.user.id), getSubscription(session.user.id)]);
  return { user: session.user, profile, subscription, premium: isPremium(subscription) };
}

export async function apiMember(request: Request) {
  const { profile, ...rest } = await apiUser(request);
  if (!profile) throw new ApiError(409, "no_profile");
  return { ...rest, profile };
}

/** Las peticiones con cookies vienen de la web y no usan esta API: así no hay riesgo de CSRF. */
export function requireToken(request: Request) {
  if (!request.headers.get("authorization")) throw new ApiError(401, "unauthorized");
}

export function apiFailure(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.code }, { status: error.status });
  if (error instanceof SyntaxError || (error instanceof Error && error.name === "ZodError")) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  console.error("Error en la API", error);
  return Response.json({ error: "server" }, { status: 500 });
}
