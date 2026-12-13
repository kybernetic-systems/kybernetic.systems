import path from "node:path";

import { describe, expect, it } from "vite-plus/test";

import { isNoindex, rolePages, sitemapUnlessNoindex } from "./prerender";

const roles = path.resolve(import.meta.dirname, "../content/roles");

describe("rolePages", () => {
	it("lists every role, so a closed one no link reaches is still built", () => {
		expect(rolePages(roles)).toContainEqual({ path: "/careers/internship" });
	});

	it("leaves out the template, as the roles collection does", () => {
		expect(rolePages(roles).map((page) => page.path)).not.toContain("/careers/_template");
	});
});

describe("isNoindex", () => {
	it("finds the tag `pageHead` renders", () => {
		expect(isNoindex('<head><meta name="robots" content="noindex"/></head>')).toBe(true);
	});

	it("reads the attributes in either order, and among other directives", () => {
		expect(isNoindex("<meta content='nofollow, noindex' name='robots'>")).toBe(true);
	});

	it("ignores other meta tags and pages that allow indexing", () => {
		expect(isNoindex('<meta name="description" content="noindex is a word"/>')).toBe(false);
		expect(isNoindex('<meta name="robots" content="index, follow"/>')).toBe(false);
	});
});

describe("sitemapUnlessNoindex", () => {
	it("excludes a noindex page from the sitemap, keeping its other sitemap settings", () => {
		const page = { path: "/careers/internship", sitemap: { priority: 0.5 } };
		const html = '<meta name="robots" content="noindex"/>';
		expect(sitemapUnlessNoindex({ page, html })).toEqual({
			sitemap: { priority: 0.5, exclude: true },
		});
	});

	it("leaves an indexable page alone", () => {
		expect(sitemapUnlessNoindex({ page: { path: "/about" }, html: "<head></head>" })).toBe(
			undefined,
		);
	});
});
