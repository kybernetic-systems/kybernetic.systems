import { useSyncExternalStore } from "react";

/** Wide enough for an A4 landscape page to be worth showing in a frame: Tailwind's `sm`. */
const WIDE_ENOUGH = "(min-width: 40rem)";

function subscribe(onChange: () => void): () => void {
	const query = window.matchMedia(WIDE_ENOUGH);
	query.addEventListener("change", onChange);
	return () => query.removeEventListener("change", onChange);
}

function canShowPdfInline(): boolean {
	return navigator.pdfViewerEnabled && window.matchMedia(WIDE_ENOUGH).matches;
}

/**
 * Whether to put a PDF in a frame on this page. Hiding a frame with CSS does not stop it loading,
 * and a browser with no PDF viewer of its own, like Chrome on Android, downloads a framed PDF the
 * moment the page opens. So the frame is only added once the browser says it has a viewer and the
 * screen is wide enough. Prerendered HTML never has it: the server answers `false`.
 */
export function useInlinePdf(): boolean {
	return useSyncExternalStore(subscribe, canShowPdfInline, () => false);
}
