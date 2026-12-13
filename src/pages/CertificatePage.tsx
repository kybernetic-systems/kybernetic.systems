import { Fragment } from "react";
import type { ReactNode } from "react";

import { Container } from "#/components/layout/Container/Container";
import { Section } from "#/components/layout/Section/Section";
import { ArrowLink } from "#/components/primitives/ArrowLink/ArrowLink";
import { Eyebrow } from "#/components/primitives/Eyebrow/Eyebrow";
import { Heading } from "#/components/primitives/Heading/Heading";
import { Text } from "#/components/primitives/Text/Text";
import { Time } from "#/components/primitives/Time/Time";
import { certificatePdfPath } from "#/content/api";
import type { Certificate, CertificatePage as CertificatePageContent } from "#/content/api";
import { useInlinePdf } from "#/lib/inline-pdf";

export type CertificatePageProps = {
	certificate: Certificate;
	page: CertificatePageContent;
};

/** Replaces `{name}` placeholders with nodes. An unknown name fails loudly rather than shipping. */
export function fillPlaceholders(text: string, values: Record<string, ReactNode>): ReactNode[] {
	return text.split(/\{(\w+)\}/u).map((part, index) => {
		// `split` with a capture group alternates text and placeholder names.
		if (index % 2 === 0) return part;
		if (!(part in values)) throw new Error(`Unknown placeholder {${part}} in "${text}"`);
		return <Fragment key={part}>{values[part]}</Fragment>;
	});
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div>
			<dt className="mb-2 font-mono text-mono-xs tracking-label text-accent uppercase">{label}</dt>
			<dd className="m-0 font-serif text-body-lg text-fg">{children}</dd>
		</div>
	);
}

/**
 * The page a certificate's QR code opens: what the certificate says, in words, a link to the PDF,
 * and the PDF itself in the browser's own viewer where there is one and room to show it.
 */
export function CertificatePage({ certificate, page }: CertificatePageProps) {
	const pdf = certificatePdfPath(certificate.number);
	const showFrame = useInlinePdf();
	const date = <Time date={certificate.awardedAt} format="day-first" />;
	return (
		<Section spacing="md">
			<Container>
				<Eyebrow className="mb-6 md:mb-8">{page.eyebrow}</Eyebrow>
				<Heading level={1} size="display" className="mb-10 max-w-[15em] md:mb-14">
					{certificate.title}
				</Heading>
				<dl className="m-0 mb-10 grid gap-x-12 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
					<Detail label={page.labels.number}>{certificate.number}</Detail>
					<Detail label={page.labels.recipient}>{certificate.recipient}</Detail>
					<Detail label={page.labels.award}>{certificate.award}</Detail>
					<Detail label={page.labels.awardedAt}>{date}</Detail>
				</dl>
				<Text size="body-lg" measure="lg" className="mb-8">
					{fillPlaceholders(page.originalNotice, { recipient: certificate.recipient, date })}
				</Text>
				<ArrowLink href={pdf} className="mb-10 md:mb-12">
					{page.openLabel}
				</ArrowLink>
				{/*
				 * No `sandbox`: Chrome shows a broken-page icon instead of its PDF viewer in a sandboxed
				 * frame. The frame only ever shows a PDF this site serves. `navpanes=0` and `view=FitH`
				 * hide the viewer's page sidebar and fit the certificate to the width; the height leaves
				 * room for the viewer's toolbar above an A4 landscape page. See `useInlinePdf` for when
				 * the link above has to do instead.
				 */}
				{showFrame && (
					// oxlint-disable-next-line react/iframe-missing-sandbox
					<iframe
						src={`${pdf}#navpanes=0&view=FitH`}
						title={`${page.frameTitle}, ${certificate.number}`}
						className="block aspect-[297/232] w-full border border-rule bg-surface"
					/>
				)}
			</Container>
		</Section>
	);
}
