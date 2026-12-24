import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aviso de privacidad de Publicador 127",
  description:
    "Aviso de privacidad y condiciones de uso de Publicador 127, herramienta personal para publicar videos en paginas de Facebook propias.",
  alternates: { canonical: "https://abelardodiaz.dev/publicador-127/privacidad" },
};

export default function PublicadorPrivacidadPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">
        Aviso de privacidad de Publicador 127
      </h1>

      <div className="space-y-4 text-muted-foreground leading-relaxed">
        <p>
          Publicador 127 es una herramienta personal de Abelardo Díaz. Sirve
          para publicar videos en las páginas de Facebook que él mismo
          administra. No está abierta a otras personas.
        </p>
        <p>
          <strong className="text-foreground">Qué datos usa.</strong> El nombre
          y el número de las páginas de su dueño, la llave que Facebook entrega
          para publicar en ellas, y el video y el texto de cada publicación.
        </p>
        <p>
          <strong className="text-foreground">Qué no hace.</strong> No recoge
          datos de quienes visitan o siguen las páginas, no vende ni comparte
          datos y no muestra publicidad.
        </p>
        <p>
          <strong className="text-foreground">Dónde se guardan.</strong> En
          equipos de su dueño. Los videos y textos se envían a Facebook para
          publicarlos.
        </p>
      </div>

      <h2 className="mt-10 mb-4 text-xl font-semibold tracking-tight">
        Cómo borrar los datos
      </h2>
      <div className="space-y-4 text-muted-foreground leading-relaxed">
        <p>
          Quien haya autorizado la herramienta puede quitarla en Facebook, en
          Configuración, Apps y sitios web. Para pedir que se borre cualquier
          dato guardado, escribe por la página de contacto:{" "}
          <a href="https://abelardodiaz.dev/contact" className="underline">
            https://abelardodiaz.dev/contact
          </a>
        </p>
      </div>

      <h2 className="mt-10 mb-4 text-xl font-semibold tracking-tight">
        Condiciones de uso
      </h2>
      <div className="space-y-4 text-muted-foreground leading-relaxed">
        <p>
          La herramienta es solo para uso de su dueño, en páginas que
          administra, y sigue las reglas de Facebook. Se ofrece sin garantías.
        </p>
        <p className="text-sm">Última actualización: 24 de diciembre de 2026.</p>
      </div>
    </div>
  );
}
