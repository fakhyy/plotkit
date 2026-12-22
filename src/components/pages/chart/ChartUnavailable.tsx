import { ChartNoAxesCombinedIcon } from "lucide-react";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";

/** Shown for unknown, unpublished or rate-limited chart links. */
export function ChartUnavailable() {
	return (
		<main className="flex h-dvh">
			<Empty>
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<ChartNoAxesCombinedIcon />
					</EmptyMedia>
					<EmptyTitle>Chart unavailable</EmptyTitle>
					<EmptyDescription>
						It may have been removed or is no longer published.
					</EmptyDescription>
				</EmptyHeader>
			</Empty>
		</main>
	);
}
