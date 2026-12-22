import { Chart } from "@/components/chart/chart";
import type { Config } from "@/lib/model";

/** The bare chart shown inside other sites' iframes. */
export function EmbedPage({ c }: { c: Config }) {
	return (
		<main data-embed className="h-dvh w-full overflow-hidden">
			<Chart embed config={c} />
		</main>
	);
}
