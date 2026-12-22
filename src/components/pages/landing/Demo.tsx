import { useState } from "react";
import { Chart } from "@/components/chart/chart";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
	type Config,
	type Kind,
	kinds,
	paint,
	radial,
	sample,
} from "@/lib/model";

const start: Config = {
	...sample("Bar"),
	title: "Cups sold per day",
	subtitle: "",
	prefix: "",
	data: [
		["Day", "Coffee", "Tea"],
		["Mon", "82", "31"],
		["Tue", "95", "38"],
		["Wed", "88", "45"],
		["Thu", "104", "41"],
		["Fri", "131", "52"],
		["Sat", "148", "67"],
		["Sun", "112", "59"],
	],
};

/** A cut-down editor for the landing page. */
export function Demo() {
	const [c, set] = useState(start);
	return (
		<div className="overflow-hidden rounded-xl border bg-background shadow-sm">
			<div className="flex flex-wrap items-center justify-between gap-2 border-b p-2">
				<ToggleGroup
					aria-label="Chart type"
					size="sm"
					value={[c.type]}
					onValueChange={([type]) =>
						type && set({ ...c, type: type as Kind } as Config)
					}
				>
					{kinds.map((k) => (
						<ToggleGroupItem key={k} value={k}>
							{k}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<p className="px-2 text-muted-foreground text-sm max-sm:hidden">
					Change a number and watch the chart.
				</p>
			</div>
			<div className="grid md:grid-cols-[18rem_minmax(0,1fr)]">
				<div className="border-b md:border-e md:border-b-0">
					<Table>
						<TableHeader className="bg-muted/50">
							<TableRow>
								{c.data[0].map((name, j) => (
									<TableHead key={name} className="px-3">
										<span className="flex items-center gap-1.5">
											{j > 0 && !radial(c.type) && (
												<i
													className="size-2 rounded-full"
													style={{ background: paint(c, j - 1) }}
												/>
											)}
											{name}
										</span>
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{c.data.slice(1).map((row, r) => (
								<TableRow key={row[0]}>
									<TableCell className="px-3">{row[0]}</TableCell>
									{row.slice(1).map((v, j) => (
										<TableCell key={c.data[0][j + 1]} className="border-s p-0">
											<input
												className="h-10 w-full min-w-0 bg-transparent px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
												aria-label={`${c.data[0][j + 1]}, ${row[0]}`}
												inputMode="decimal"
												maxLength={7}
												value={v}
												onChange={(e) =>
													set({
														...c,
														data: c.data.map((cells, y) =>
															cells.map((cell, x) =>
																y === r + 1 && x === j + 1
																	? e.target.value
																	: cell,
															),
														),
													})
												}
											/>
										</TableCell>
									))}
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
				<div className="h-88 bg-muted/40 p-3 sm:p-6 md:h-104">
					<Chart config={c} />
				</div>
			</div>
		</div>
	);
}
