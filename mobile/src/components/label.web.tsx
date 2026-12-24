import { fonts, OVER } from "@/theme";
import type { LabelProps } from "./label";

/** La vista previa del navegador sabe dibujar una caja por línea. */
export function Label({ text, number, size }: LabelProps) {
  return (
    <div role="text" aria-label={number ? `Versículo ${number}. ${text}` : text} style={{ fontFamily: fonts.bold, fontSize: size, lineHeight: 1.5, textAlign: "left" }}>
      <span style={{ background: OVER.label, color: OVER.onLabel, padding: ".14em .42em .18em", borderRadius: ".3em", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>
        {number ? <span style={{ color: OVER.number, marginRight: ".35em" }}>{number}</span> : null}{text}
      </span>
    </div>
  );
}
