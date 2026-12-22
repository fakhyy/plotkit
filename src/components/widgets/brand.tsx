import { Link } from "@tanstack/react-router";
import logo from "@/assets/plotkit.svg";

const className =
	"flex items-center gap-2 rounded-md font-semibold text-foreground text-lg tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The Plotkit logo, linking home. With `leaving`, it does a full page load so
 * the editor's "unsaved changes" warning can fire.
 */
export function Brand({ leaving = false }: { leaving?: boolean }) {
	const content = (
		<>
			<img src={logo} alt="" className="size-7" />
			<span>Plotkit</span>
		</>
	);
	return leaving ? (
		<a href="/" className={className}>
			{content}
		</a>
	) : (
		<Link to="/" className={className}>
			{content}
		</Link>
	);
}
