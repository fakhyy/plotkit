import { useEffect, useRef } from "react";
import { init } from "@/lib/echarts";
import { options } from "@/lib/engine";
import type { Config } from "@/lib/model";

/** The ECharts canvas. Browser only; loaded lazily by <Chart>. */
export default function Plot({ c }: { c: Config }) {
	const el = useRef<HTMLDivElement>(null);
	const instance = useRef<ReturnType<typeof init> | null>(null);

	useEffect(() => {
		if (!el.current) return;
		const chart = init(el.current);
		instance.current = chart;
		const observer = new ResizeObserver(() => chart.resize());
		observer.observe(el.current);
		return () => {
			observer.disconnect();
			chart.dispose();
			instance.current = null;
		};
	}, []);

	useEffect(() => {
		instance.current?.setOption(options(c), {
			notMerge: true,
			lazyUpdate: true,
		});
	}, [c]);

	return <div ref={el} style={{ flex: 1, minHeight: 0 }} />;
}
