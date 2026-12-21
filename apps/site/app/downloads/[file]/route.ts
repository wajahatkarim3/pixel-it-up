import { bundles } from "@/lib/downloads";

// One ZIP per catalog tab, written into out/downloads/ at build time. Served as plain static files.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => bundles().map((b) => ({ file: b.file }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const b = bundles().find((x) => x.file === file);
  if (!b) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(b.build()), { headers: { "Content-Type": "application/zip" } });
}
