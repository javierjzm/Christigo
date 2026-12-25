import Image from "next/image";
import { PublicPage } from "@/components/public-page";
import { MESSAGES_PER_DAY } from "@/content/plans";
import { PRICES } from "@/lib/billing";
import hoy from "../../public/portada-hoy.webp";
import lectura from "../../public/portada-lectura.webp";

export default function Home() {
  return (
    <PublicPage wide>
      <div className="grid items-center gap-12 py-8 md:grid-cols-[1.1fr_1fr] md:py-14">
        <div>
          <h1 className="display">Tu Biblia como amigo</h1>
          <p className="mt-6 max-w-md text-xl">
            Christigo es una app para leer la Biblia un poco cada día. Te sitúa, te enseña el pasaje con letra grande y paras cuando quieras.
          </p>
          <p className="mt-6 text-lg font-bold">La estamos preparando para iPhone.</p>
        </div>
        <div className="flex justify-center gap-4">
          <Image src={hoy} alt="La pantalla Hoy: día 1 de 90, «Una carta desde la cárcel» y el botón Empezar" priority className="shot" />
          <Image src={lectura} alt="Una lectura abierta, con el versículo de hoy en letra grande y el botón Siguiente" priority className="shot shot-low" />
        </div>
      </div>

      <div className="grid gap-10 border-t border-line py-12 text-lg md:grid-cols-2 md:gap-16">
        <section>
          <h2>Gratis</h2>
          <p className="mt-3">Un viaje de 90 días por la Biblia, con una lectura corta cada día. El versículo diario. Y los 66 libros de la Reina-Valera de 1909.</p>
        </section>
        <section>
          <h2>Con Premium</h2>
          <p className="mt-3">
            La explicación de cada lectura, escucharlo todo en voz alta y {MESSAGES_PER_DAY} preguntas al día a una IA que te enseña de qué versículos sale su respuesta.
          </p>
          <p className="mt-3">{PRICES.month.label} al mes o {PRICES.year.label} al año. Se cancela cuando quieras.</p>
        </section>
      </div>
    </PublicPage>
  );
}
