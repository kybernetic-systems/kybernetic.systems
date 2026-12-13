import { createFileRoute, notFound } from "@tanstack/react-router";

import { getCertificate, getCertificatePage, getSite } from "#/content/api";
import { formatDayFirstDate } from "#/lib/format-date";
import { pageHead } from "#/lib/seo";
import { CertificatePage } from "#/pages/CertificatePage";

/*
 * The address printed on each certificate, and encoded in its QR code. Kept out of search: the page
 * is there for whoever holds the paper, not for anybody searching for the person named on it.
 */
export const Route = createFileRoute("/certificates/$number")({
	loader: ({ params }) => {
		const certificate = getCertificate(params.number);
		if (!certificate) throw notFound();
		return { certificate, page: getCertificatePage(), site: getSite() };
	},
	head: ({ loaderData }) => {
		if (!loaderData) return {};
		const { certificate, site } = loaderData;
		return pageHead({
			site,
			title: `${certificate.title} ${certificate.number}`,
			description: `Awarded to ${certificate.recipient} for the ${certificate.award} on ${formatDayFirstDate(certificate.awardedAt)}.`,
			path: `/certificates/${certificate.number}`,
			noindex: true,
		});
	},
	component: CertificateRoute,
});

function CertificateRoute() {
	const { certificate, page } = Route.useLoaderData();
	return <CertificatePage certificate={certificate} page={page} />;
}
