import { type CollectionEntry, getCollection } from "astro:content";
import type { GroupedNotesByYear, Note } from "@/types";

async function getRawNotes(): Promise<CollectionEntry<"notes">[]> {
  try {
    return await getCollection("notes");
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error("Error fetching notes collection:", error);
    }
    return [];
  }
}

export async function getAllNoteEntries(): Promise<CollectionEntry<"notes">[]> {
  return await getRawNotes();
}

export async function getAllNotes(sorted = true): Promise<Note[]> {
  const notesCollection = await getRawNotes();

  const allNotes: Note[] = notesCollection.map((entry) => ({
    title: entry.data.title,
    publishDate: entry.data.publishDate,
    slug: entry.data.slug,
    description: entry.data.description,
    starred: entry.data.starred,
  }));

  if (sorted) {
    allNotes.sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime());
  }

  return allNotes;
}

export async function getLatestNotes(count = 1): Promise<Note[]> {
  const sortedNotes = await getAllNotes(true);
  return sortedNotes.slice(0, count);
}

export async function getLatestNote(): Promise<Note | null> {
  const [latest] = await getLatestNotes(1);
  return latest ?? null;
}

/**
 * Returns notes grouped by publish year, with years and notes within each year
 * sorted newest first.
 *
 * Notes are sorted first; groupBy keeps that order inside each year. Then the years are sorted.
 */
export async function getNotesGroupedByYear(): Promise<GroupedNotesByYear> {
  const notes: Note[] = await getAllNotes(true);

  const groupedNotes = Object.groupBy(notes, (note) => new Date(note.publishDate).getFullYear());

  // Every key groupBy creates holds at least one note, so no group is undefined.
  return (Object.entries(groupedNotes) as [string, Note[]][]).sort(
    (a, b) => Number(b[0]) - Number(a[0]),
  );
}
