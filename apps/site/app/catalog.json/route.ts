import { loadCatalog } from "@/lib/icons";

// Every icon's metadata in one static file, fetched the first time someone opens an icon sheet or rolls the dice
// (kept out of every page's HTML). The catalog page hands its own copy to the sheet instead.
export const dynamic = "force-static";
export const GET = () => {
  const { entries, sections } = loadCatalog();
  return Response.json({ entries, sections });
};
