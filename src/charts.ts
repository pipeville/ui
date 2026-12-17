// @pipeville/ui/charts: themed charts on recharts. A separate entry because recharts is an optional peer
// dependency: install it (`npm install recharts`) in apps that draw charts. The chart pieces that need no
// library (ChartTooltip, ChartLegend, ChartEmpty, Sparkline, chartStyle) stay in the main entry.
export {
  AreaChart, BarChart, LineChart, PieChart, seriesColor, timeTick, timeTicks, valueTicks,
  type AreaChartProps, type BarChartProps, type ChartFormat, type ChartSeries, type LineChartProps, type PieChartProps, type PieSlice,
} from './components/Charts.js';
