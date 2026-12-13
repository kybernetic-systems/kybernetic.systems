import { describe, expect, it } from "vite-plus/test";

import { fillPlaceholders } from "./CertificatePage";

describe("fillPlaceholders", () => {
	it("puts each value where its placeholder was", () => {
		const parts = fillPlaceholders("Given to {recipient} on {date}.", {
			recipient: "Aarya Jain",
			date: "December 12, 2026",
		});
		expect(parts[0]).toBe("Given to ");
		expect(parts[2]).toBe(" on ");
		expect(parts[4]).toBe(".");
		expect(parts).toHaveLength(5);
	});

	it("fails on a placeholder it has no value for, rather than showing it", () => {
		expect(() => fillPlaceholders("Given to {name}.", { recipient: "Aarya Jain" })).toThrow(
			"{name}",
		);
	});
});
