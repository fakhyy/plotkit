import { BarChart, LineChart, PieChart } from "echarts/charts";
import {
	GridComponent,
	LegendComponent,
	TooltipComponent,
} from "echarts/components";
import { use as register } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";

register([
	CanvasRenderer,
	GridComponent,
	TooltipComponent,
	LegendComponent,
	BarChart,
	LineChart,
	PieChart,
]);

export { init, use as register } from "echarts/core";
