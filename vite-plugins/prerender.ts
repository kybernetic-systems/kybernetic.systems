/**
 * What the prerenderer needs beyond following links from the home page: the pages no link reaches,
 * and which of the pages it writes belong in the sitemap.
 */
import { readdirSync } from "node:fs";

/**
 * Every role's page, closed ones included. The prerenderer finds pages by following links, and a
 * closed role is left out of the Careers list, so without this its page would never be written and
 * its address would answer 404. Mirrors the roles collection: `*.md` minus `_*.md`, each published
 * under its file name.
 */
export function rolePages(directory: string): { path: string }[] {
	return readdirSync(directory)
		.filter((name) => name.endsWith(".md") && !name.startsWith("_"))
		.map((name) => `/careers/${name.slice(0, -".md".length)}`)
		.toSorted((a, b) => a.localeCompare(b))
		.map((path) => ({ path }));
}

/** Whether a rendered page carries `<meta name="robots">` with `noindex` in it. */
export function isNoindex(html: string): boolean {
	return /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)[^>]*>/iu.test(
		html,
	);
}

/**
 * For the prerenderer's `onSuccess`: keeps a page that says `noindex` out of the sitemap, which
 * would otherwise ask search engines to index the very page that tells them not to. The page's own
 * judgement decides, so a closed role leaves the sitemap the moment its status changes.
 */
export function sitemapUnlessNoindex({
	page,
	html,
}: {
	page: { path: string; sitemap?: object | undefined };
	html: string;
}): { sitemap: object } | undefined {
	return isNoindex(html) ? { sitemap: { ...page.sitemap, exclude: true } } : undefined;
}
