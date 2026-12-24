import { useReadParts } from "./local";
import { usePlanDays } from "./queries";

/** Si una parte está leída, en la cuenta o en este teléfono. La clave es como "salmos/3". */
export function useIsDone() {
  const saved = usePlanDays().data;
  const parts = useReadParts();
  return (key: string) => {
    const [id, n] = key.split("/");
    return parts.includes(key) || (saved?.[id]?.includes(Number(n)) ?? false);
  };
}
