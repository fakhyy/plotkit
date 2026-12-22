import { useTheme } from "@lonik/themer";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Menu,
	MenuPopup,
	MenuRadioGroup,
	MenuRadioItem,
	MenuTrigger,
} from "@/components/ui/menu";

const THEMES = [
	{ value: "light", label: "Light", icon: SunIcon },
	{ value: "dark", label: "Dark", icon: MoonIcon },
	{ value: "system", label: "System", icon: MonitorIcon },
] as const;

export function ThemeToggle() {
	const { theme, setTheme } = useTheme();

	return (
		<Menu>
			<MenuTrigger
				render={
					<Button variant="ghost" size="icon" aria-label="Toggle theme" />
				}
			>
				{/* Icons swap via CSS so server and client markup always match. */}
				<SunIcon className="dark:hidden" />
				<MoonIcon className="hidden dark:block" />
			</MenuTrigger>
			<MenuPopup align="end">
				<MenuRadioGroup
					value={theme ?? "system"}
					onValueChange={(value) => setTheme(String(value))}
				>
					{THEMES.map(({ value, label, icon: Icon }) => (
						<MenuRadioItem key={value} value={value}>
							<span className="flex items-center gap-2">
								<Icon className="opacity-72" />
								{label}
							</span>
						</MenuRadioItem>
					))}
				</MenuRadioGroup>
			</MenuPopup>
		</Menu>
	);
}
