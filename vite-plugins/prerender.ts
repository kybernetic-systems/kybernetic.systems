/**
 * What the prerenderer needs beyond following links from the home page: the pages no link reaches,
 * and which of the pages it writes belong in the sitemap.
 */
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

/** One page per content file, published under its file name, skipping `_`-prefixed files. */
function pagesFor(directory: string, extension: string, base: string): { path: string }[] {
	return readdirSync(directory)
		.filter((name) => name.endsWith(extension) && !name.startsWith("_"))
		.map((name) => `${base}/${name.slice(0, -extension.length)}`)
		.toSorted((a, b) => a.localeCompare(b))
		.map((pagePath) => ({ path: pagePath }));
}

/**
 * Every role's page, closed ones included. The prerenderer finds pages by following links, and a
 * closed role is left out of the Careers list, so without this its page would never be written and
 * its address would answer 404. Mirrors the roles collection: `*.md` minus `_*.md`.
 */
export function rolePages(directory: string): { path: string }[] {
	return pagesFor(directory, ".md", "/careers");
}

/**
 * Every certificate's page. Nothing on the site links to one: they are reached from the QR code
 * printed on the certificate, so the prerenderer has to be told about each.
 */
export function certificatePages(directory: string): { path: string }[] {
	return pagesFor(directory, ".yaml", "/certificates");
}

/**
 * For the prerenderer's `filter`: skips any path that is a file in `public/`. The build copies those
 * as they are, but a page linking to one (a certificate's PDF) sends the crawler to it, and the
 * crawler reads the response as text and writes it back over the copy, corrupting anything binary.
 *
 * The crawler adds what it finds to the sitemap's list before it asks the filter, so skipping the
 * file has to take it out of the sitemap too.
 */
export function notInPublic(
	publicDirectory: string,
): (page: { path: string; sitemap?: object | undefined }) => boolean {
	return (page) => {
		const file = path.join(publicDirectory, page.path.split(/[?#]/u)[0] ?? "");
		if (!statSync(file, { throwIfNoEntry: false })?.isFile()) return true;
		page.sitemap = { ...page.sitemap, exclude: true };
		return false;
	};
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
