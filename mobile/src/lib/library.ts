import { BOOKS } from "@/data/books";
import { LIBRARY, type BookGroup } from "@/data/library";

export type Volume = { code: string; name: string; number: number; line: string };
export type Shelf = Pick<BookGroup, "name" | "about" | "testament"> & { books: Volume[] };

const CODES = Object.keys(BOOKS);

/** Los libros por grupos, numerados del 1 al 66. */
export const SHELVES: Shelf[] = LIBRARY.map(({ books, ...group }) => ({
  ...group,
  books: Object.entries(books).map(([code, line]) => ({ code, name: BOOKS[code], number: CODES.indexOf(code) + 1, line })),
}));

export const VOLUMES = SHELVES.flatMap((s) => s.books);
