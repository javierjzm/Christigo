import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { request } from "./server";

/** Descarga todos los datos y abre el menú del sistema para guardarlos donde se quiera. */
export async function exportData() {
  const content = await (await request("/api/v1/export")).text();
  if (Platform.OS === "web") {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type: "application/json" }));
    link.download = "christigo-datos.json";
    link.click();
    return;
  }
  const file = new File(Paths.cache, "christigo-datos.json");
  file.create({ overwrite: true });
  file.write(content);
  try {
    await Sharing.shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json", dialogTitle: "Guardar tus datos" });
  } finally {
    file.delete();
  }
}
