import {
	AlertDialog,
	AlertDialogClose,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogPopup,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/** A destructive confirmation, e.g. before deleting a chart. */
export function ConfirmDialog({
	open,
	close,
	title,
	description,
	action,
	onConfirm,
}: {
	open: boolean;
	close: () => void;
	title: string;
	description: string;
	action: string;
	onConfirm: () => void;
}) {
	return (
		<AlertDialog open={open} onOpenChange={(next) => !next && close()}>
			<AlertDialogPopup>
				<AlertDialogHeader>
					<AlertDialogTitle>{title}</AlertDialogTitle>
					<AlertDialogDescription>{description}</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogClose render={<Button variant="ghost" />}>
						Cancel
					</AlertDialogClose>
					<AlertDialogClose
						render={<Button variant="destructive" />}
						onClick={onConfirm}
					>
						{action}
					</AlertDialogClose>
				</AlertDialogFooter>
			</AlertDialogPopup>
		</AlertDialog>
	);
}
