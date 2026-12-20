import { loadCatalog } from "@/lib/icons";

// One static file with every slug, fetched only when someone rolls the dice (keeps it out of every page).
export const dynamic = "force-static";
export const GET = () => Response.json(loadCatalog().entries.map((e) => e.slug));
