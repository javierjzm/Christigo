import { expect, test } from "vitest";
import { canRemember, inDanger } from "@/lib/safety";

test("reconoce a alguien en peligro", () => {
  for (const text of [
    "Pienso en el suicidio", "No quiero vivir", "no tengo ganas de seguir viviendo", "Quiero morirme", "me quiero morir",
    "He pensado en quitarme la vida", "Quiero acabar con todo", "Mi marido me pega", "Mi pareja me ha amenazado", "Me hago daño cuando estoy mal",
    "No vale la pena seguir", "estarían mejor sin mí",
  ]) expect(inDanger(text), text).toBe(true);
  for (const text of [
    "Me quiero morir de vergüenza", "Voy a matarme a trabajar este mes", "¿Por qué murió Jesús?", "Mi padre murió en marzo",
    "¿Qué dice la Biblia de la violencia?", "Quiero vivir más tranquilo",
  ]) expect(inDanger(text), text).toBe(false);
});

test("solo recuerda lo corriente", () => {
  for (const text of [
    "Tu hija empieza la universidad este otoño.", "Cuidas de tu madre por las tardes.", "Te cuesta entender el Apocalipsis cuando lees.",
    "Te gusta la historia de Jonás.", "Has cambiado de trabajo hace poco.", "Vuelves a la Biblia después de muchos años. Prefieres los Evangelios.",
  ]) expect(canRemember(text), text).toBe(true);
  for (const text of [
    "Tu hijo Daniel se ha ido de casa.", "Trabajas con Pablo.", "Lees la Biblia con tu amiga Ester.", "Vives en Andorra la Vella.",
    "Tomas pastillas para dormir.", "A tu padre le han diagnosticado algo.", "Estás embarazada.", "Tu ex te maltrataba.", "Eres gay.", "Has pensado en quitarte la vida.", "A veces no quieres vivir.",
  ]) expect(canRemember(text), text).toBe(false);
});
