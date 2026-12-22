import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { InputProps } from "@/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";

export function PasswordInput({
	disabled,
	...props
}: Omit<InputProps, "type">) {
	const [showPassword, setShowPassword] = useState(false);
	const label = showPassword ? "Hide password" : "Show password";

	return (
		<InputGroup>
			<InputGroupInput
				{...props}
				disabled={disabled}
				type={showPassword ? "text" : "password"}
			/>
			<InputGroupAddon align="inline-end">
				<Tooltip>
					<TooltipTrigger
						render={
							<Button
								aria-label={label}
								disabled={disabled}
								onClick={() => setShowPassword((value) => !value)}
								size="icon-xs"
								variant="ghost"
							/>
						}
					>
						{showPassword ? <EyeOffIcon /> : <EyeIcon />}
					</TooltipTrigger>
					<TooltipPopup>{label}</TooltipPopup>
				</Tooltip>
			</InputGroupAddon>
		</InputGroup>
	);
}
