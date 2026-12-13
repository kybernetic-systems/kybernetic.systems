import { expect } from "storybook/test";

import { site } from "#/content/fixtures";
import { mailto } from "#/lib/mailto";
import preview from "#storybook/preview";

import { CalloutPanel } from "./CalloutPanel";

const meta = preview.meta({
	title: "Patterns/CalloutPanel",
	component: CalloutPanel,
	tags: ["autodocs"],
	args: {
		// No page uses the panel at the moment; this is the open-application call the Careers page had.
		title: "Nothing here fits you?",
		body: "Send the same three things and say what you are hoping to do here. Open applications are read by a person.",
		action: {
			label: "Write to us",
			href: mailto({ to: site.email, subject: "Open application" }),
		},
	},
});

export const OpenApplication = meta.story({
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("region", { name: "Nothing here fits you?" }),
		).toBeInTheDocument();
		await expect(
			canvas.getByRole("link", { name: "Write to us (opens your email app)" }),
		).toHaveAttribute("href", "mailto:adit.shah@kybernetic.systems?subject=Open%20application");
	},
});

export const Narrow = meta.story({
	decorators: [
		(Story) => (
			<div className="max-w-sm">
				<Story />
			</div>
		),
	],
});
