import { Platform } from "react-native";
import { TabBar } from "@/components/tab-bar";
import { useEndNotice } from "@/lib/use-end-notice";
import { useOpenNotice } from "@/lib/use-open-notice";

/** Las mismas cinco pestañas para todo el mundo. Lo que es de Premium se explica dentro. */
export default function TabsLayout() {
  useEndNotice();
  return (
    <>
      <TabBar />
      {Platform.OS !== "web" && <OpenNotice />}
    </>
  );
}

/** En el navegador no hay avisos que abrir. */
function OpenNotice() {
  useOpenNotice();
  return null;
}
