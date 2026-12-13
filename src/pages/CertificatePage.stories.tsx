import { expect } from "storybook/test";

import { certificate, certificatePage } from "#/content/fixtures";
import { expectWellFormedPage } from "#/stories/page-checks";
import { PageFrame } from "#/stories/PageFrame";
import preview from "#storybook/preview";

import { CertificatePage } from "./CertificatePage";

const meta = preview.meta({
	title: "Pages/Certificate",
	component: CertificatePage,
	parameters: {
		layout: "fullscreen",
		tanstack: {
			router: {
				route: { path: "/certificates/$number" },
				params: { number: certificate.number },
			},
		},
	},
	args: { certificate, page: certificatePage },
	// The test browser has no PDF viewer of its own, so each story says whether to pretend it does.
	beforeEach: ({ parameters }) => {
		const original = Object.getOwnPropertyDescriptor(Navigator.prototype, "pdfViewerEnabled");
		Object.defineProperty(navigator, "pdfViewerEnabled", {
			configurable: true,
			get: () => parameters["pdfViewerEnabled"] !== false,
		});
		return () => {
			Reflect.deleteProperty(navigator, "pdfViewerEnabled");
			if (original) Object.defineProperty(Navigator.prototype, "pdfViewerEnabled", original);
		};
	},
	// The shell renders inside the story so its links are inside the Storybook router.
	render: (args) => (
		<PageFrame>
			<CertificatePage {...args} />
		</PageFrame>
	),
});

export const Default = meta.story({
	play: async ({ canvas, canvasElement }) => {
		await expectWellFormedPage(canvasElement);
		// The date is its own `<time>` element, so the sentence is read from the whole paragraph.
		const notice = canvas.getByText(/^This is a copy\./u);
		await expect(notice).toBeVisible();
		await expect(notice).toHaveTextContent(
			"This is a copy. The original, signed by the Director and stamped with the company seal, was given to Aarya Jain in person on 12 December 2026.",
		);
		await expect(canvas.getAllByText("12 December 2026").length).toBeGreaterThan(0);
		await expect(canvas.getByRole("link", { name: /Open the PDF/u })).toHaveAttribute(
			"href",
			"/certificates/KS-2026-001.pdf",
		);
		await expect(canvas.getByTitle("The certificate, KS-2026-001")).toHaveAttribute(
			"src",
			"/certificates/KS-2026-001.pdf#navpanes=0&view=FitH",
		);
	},
});

/** Chrome on Android, for one: the frame would download the PDF, so there is only the link. */
export const WithoutPdfViewer = meta.story({
	parameters: { pdfViewerEnabled: false },
	play: async ({ canvas }) => {
		await expect(canvas.queryByTitle("The certificate, KS-2026-001")).not.toBeInTheDocument();
		await expect(canvas.getByRole("link", { name: /Open the PDF/u })).toBeVisible();
	},
});

export const Mobile = meta.story({ globals: { viewport: { value: "mobile" } } });
