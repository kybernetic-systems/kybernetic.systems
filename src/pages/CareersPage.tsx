import { Prose } from "#/components/content/Prose/Prose";
import { Container } from "#/components/layout/Container/Container";
import { Section } from "#/components/layout/Section/Section";
import { Split } from "#/components/layout/Split/Split";
import { PageIntro } from "#/components/patterns/PageIntro/PageIntro";
import { RoleListItem } from "#/components/patterns/RoleListItem/RoleListItem";
import { Eyebrow } from "#/components/primitives/Eyebrow/Eyebrow";
import { Meta } from "#/components/primitives/Meta/Meta";
import { Text } from "#/components/primitives/Text/Text";
import type { CareersPage as CareersPageContent, RoleSummary } from "#/content/api";

export type CareersPageProps = {
	page: CareersPageContent;
	roles: RoleSummary[];
};

export function CareersPage({ page, roles }: CareersPageProps) {
	return (
		<>
			<PageIntro eyebrow={page.intro.eyebrow} title={page.intro.title} lead={page.intro.lead} />
			<Section spacing="none" labelledBy="roles" className="pb-section">
				<Container>
					<div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-3">
						<Eyebrow as="h2" id="roles">
							{page.roles.eyebrow}
						</Eyebrow>
						<Meta size="sm" tracking="meta" className="normal-case">
							{page.roles.location}
						</Meta>
					</div>
					{roles.length === 0 ? (
						<Text size="body-lg" tone="muted" className="border-t border-rule py-10">
							{page.roles.emptyMessage}
						</Text>
					) : (
						<ul className="m-0 list-none border-b border-rule p-0">
							{roles.map((role) => (
								<li key={role.slug}>
									<RoleListItem role={role} readLabel={page.roles.readLabel} />
								</li>
							))}
						</ul>
					)}
				</Container>
			</Section>
			<Section spacing="none" labelledBy="commitments" className="pb-section">
				<Container>
					<Split
						aside={
							<Eyebrow as="h2" id="commitments">
								{page.commitments.eyebrow}
							</Eyebrow>
						}
					>
						<Prose content={page.commitments.body} className="max-w-measure-lg" />
					</Split>
				</Container>
			</Section>
			<Section spacing="md" labelledBy="honesty">
				<Container>
					<Split
						aside={
							<Eyebrow as="h2" id="honesty">
								{page.honesty.eyebrow}
							</Eyebrow>
						}
					>
						<Prose content={page.honesty.body} className="max-w-measure-lg" />
					</Split>
				</Container>
			</Section>
		</>
	);
}
