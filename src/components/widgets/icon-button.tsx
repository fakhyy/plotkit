import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";

/** An icon-only button with a tooltip that doubles as its accessible name. */
export function IconButton({
	label,
	...props
}: { label: string } & ComponentProps<typeof Button>) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button variant="ghost" size="icon" aria-label={label} {...props} />
				}
			/>
			<TooltipPopup>{label}</TooltipPopup>
		</Tooltip>
	);
}
