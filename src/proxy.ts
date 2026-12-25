import { NextResponse, type NextRequest } from "next/server";
import { PUBLIC_PAGES, webOpen } from "@/lib/site";

export function proxy(request: NextRequest) {
  if (webOpen()) return NextResponse.next();
  const read = request.method === "GET" || request.method === "HEAD";
  // Las acciones de la web antigua se llaman con POST a cualquier página.
  if (!read) return new NextResponse(null, { status: 404 });
  if (PUBLIC_PAGES.includes(request.nextUrl.pathname)) return NextResponse.next();
  return NextResponse.redirect(new URL("/", process.env.APP_URL || request.url));
}

/** Todo menos la API, los archivos de Next y los que llevan extensión. */
export const config = { matcher: ["/((?!api/|_next/|.*\\..*).*)"] };
