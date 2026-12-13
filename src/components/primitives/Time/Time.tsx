import { formatDate, formatDayFirstDate, formatLongDate } from "#/lib/format-date";

export type TimeProps = {
	/** A `YYYY-MM-DD` calendar date. */
	date: string;
	format?: "short" | "long" | "day-first";
	className?: string | undefined;
};

/**
 * A machine-readable date: "Jul 12, 2026" (short), "July 27, 2026" (long) or "12 December 2026"
 * (day-first).
 */
export function Time({ date, format = "short", className }: TimeProps) {
	return (
		<time dateTime={date} className={className}>
			{format === "day-first"
				? formatDayFirstDate(date)
				: format === "long"
					? formatLongDate(date)
					: formatDate(date)}
		</time>
	);
}
