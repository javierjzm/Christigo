import { saveFavorite } from "@/app/actions";
import { Submit } from "./submit";

export function FavoriteButton({ passage, saved }: { passage: string; saved: boolean }) {
  return (
    <form action={saveFavorite.bind(null, passage, !saved)}>
      <Submit plain>{saved ? "Quitar de guardados" : "Guardar pasaje"}</Submit>
    </form>
  );
}
