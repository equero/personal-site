import { getCollection } from "astro:content";
import type { Honor } from "@/types";

// Year field may be a range (e.g. "2021-2023"); sorting uses the first year only.
function compareByFirstYearDesc(a: Honor, b: Honor): number {
  const firstYear = (year: string) => Number.parseInt(year.split("-")[0], 10);
  return firstYear(b.year) - firstYear(a.year);
}

export async function getAllHonors(sorted = false): Promise<Honor[]> {
  const honorsCollection = await getCollection("honors");
  const honors: Honor[] = honorsCollection.map((honor) => honor.data);

  if (sorted) {
    honors.sort(compareByFirstYearDesc);
  }

  return honors;
}

export async function getAllHonorsGroupByCategory(
  sorted = false,
): Promise<Record<string, Honor[]>> {
  // Group before sorting: categories keep the order they first appear in the collection.
  const honors = await getAllHonors(false);
  // Every key groupBy creates holds at least one honor, so no group is undefined.
  const groupedHonors = Object.groupBy(honors, (honor) => honor.category) as Record<
    string,
    Honor[]
  >;

  if (sorted) {
    for (const category of Object.values(groupedHonors)) {
      category.sort(compareByFirstYearDesc);
    }
  }

  return groupedHonors;
}
