import { CircleAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function FormAlert({
	message,
	className,
}: {
	message: string | null | undefined;
	className?: string;
}) {
	if (!message) return null;

	return (
		<div
			role="alert"
			className={cn(
				"flex items-start gap-2 rounded-lg border border-destructive/32 bg-destructive/4 px-3 py-2 text-destructive-foreground text-sm",
				className,
			)}
		>
			<CircleAlertIcon className="mt-0.5 size-4 shrink-0" />
			<span>{message}</span>
		</div>
	);
}
