import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { chapterCount } from "./bible";

const KEY = "verso.capitulo";
type Place = { book: string; chapter: number };

export const saveLastChapter = (place: Place) => AsyncStorage.setItem(KEY, JSON.stringify(place)).catch(() => {});

export function useLastChapter() {
  const [last, setLast] = useState<Place | null>(null);
  useFocusEffect(useCallback(() => {
    void AsyncStorage.getItem(KEY).then((raw) => {
      const place = raw ? (JSON.parse(raw) as Place) : null;
      setLast(place && place.chapter <= chapterCount(place.book) ? place : null);
    }).catch(() => {});
  }, []));
  return last;
}
