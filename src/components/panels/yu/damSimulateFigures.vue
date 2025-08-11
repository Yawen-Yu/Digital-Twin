<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>模拟调度</template>
		<template #Panelcontent>
			<div ref="chartRef" class="chart-container"></div>
		</template>
	</BasePanel>
</template>

<script setup>
import * as echarts from "echarts";
import { useWaterDamStore } from "@/store/waterDamStore";
import { ref, onMounted, onBeforeUnmount, computed, nextTick } from "vue";
import BasePanel from "@/components/common/basePanel.vue";

const chartInstance = ref(null);
const damStore = useWaterDamStore();
const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const now = new Date();
const generateTimeLabels = () => {
	return Array.from({ length: 5 }, (_, i) => {
		const time = new Date(now.getTime() + i * 10 * 1000);
		return time.toLocaleTimeString("zh-CN", {
			hour12: false,
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		});
	});
};

const timeLabels = ref(generateTimeLabels());
const chartRef = ref(null);

const currentWaterLevel = computed(() => damStore.waterLevel);
const currentTotalFlow = computed(() => damStore.totalOverflow);

const waterLevelHistory = ref(Array(5).fill(0));
const flowHistory = ref(Array(5).fill(0));

const initHistoryData = () => {
	const initialLevel = currentWaterLevel.value ?? 28;
	const initialFlow = currentTotalFlow.value ?? 0;

	waterLevelHistory.value = Array(5).fill(initialLevel).map(Number);
	flowHistory.value = Array(5).fill(initialFlow).map(Number);
};

const updateChartData = () => {
	timeLabels.value.shift();
	const lastTime = new Date();
	lastTime.setTime(lastTime.getTime() + 4 * 10 * 1000);
	timeLabels.value.push(
		lastTime.toLocaleTimeString("zh-CN", {
			hour12: false,
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		})
	);
	waterLevelHistory.value = [
		...waterLevelHistory.value.slice(1),
		currentWaterLevel.value,
	];
	flowHistory.value = [...flowHistory.value.slice(1), currentTotalFlow.value];
	if (chartInstance.value) {
		chartInstance.value.setOption({
			xAxis: {
				data: timeLabels.value,
			},
			series: [{ data: waterLevelHistory.value }, { data: flowHistory.value }],
		});
	}
};

const initChart = () => {
	const tryInit = () => {
		if (!chartRef.value) {
			setTimeout(tryInit, 1000);
			return;
		}
		const { clientWidth, clientHeight } = chartRef.value;
		if (clientWidth > 0 && clientHeight > 0) {
			chartInstance.value = echarts.init(chartRef.value);
			initHistoryData();
			chartInstance.value.setOption(
				getRainfallFlowOption(
					flowHistory.value,
					timeLabels.value,
					waterLevelHistory.value
				)
			);
			setInterval(updateChartData, 10000);
		} else {
			setTimeout(tryInit, 1000);
		}
	};
	tryInit();
};

onMounted(() => {
	nextTick(() => {
		initChart();
	});
});

onBeforeUnmount(() => {
	if (chartInstance.value) {
		chartInstance.value.dispose();
		chartInstance.value = null;
	}
});

const getRainfallFlowOption = (flowRateData, timeLabels, waterLevelData) => ({
	grid: {
		bottom: 70,
		left: "11%",
		right: "11%",
	},
	tooltip: {
		trigger: "axis",
		axisPointer: { type: "cross" },
		position: ["40%", "10%"],
		backgroundColor: "rgba(0,0,0,0.7)",
		borderColor: "#37A2FF",
		textStyle: { color: "#fff" },
	},
	legend: {
		data: ["溢洪流量", "当前水位"],
		top: 30,
		textStyle: {
			color: "#fff",
		},
	},
	xAxis: {
		type: "category",
		boundaryGap: false,
		data: timeLabels,
		axisLabel: {
			color: "#fff",
			interval: 0,
		},
		axisLine: {
			onZero: false,
			lineStyle: {
				color: "#fff",
			},
		},
	},
	yAxis: [
		{
			name: "当前水位(m)",
			type: "value",
			min: 20,
			max: 60,
			axisLabel: {
				color: "#fff",
			},
			nameTextStyle: {
				color: "#fff",
				padding: [0, 0, 0, 20],
			},
		},
		{
			name: "溢洪流量(m³/s)",
			nameLocation: "start",
			alignTicks: true,
			type: "value",
			min: 0,
			max: 600,
			interval: 100,
			splitNumber: 6,
			alignTicks: false,
			axisLabel: {
				color: "#fff",
			},
			nameTextStyle: {
				color: "#fff",
				padding: [0, 20, 0, 0],
			},
			nameLocation: "end",
		},
	],
	series: [
		{
			name: "当前水位",
			type: "line",
			lineStyle: {
				width: 3,
				color: "#37a2ff",
			},
			areaStyle: {
				color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
					{ offset: 0, color: "#00f2fe40" },
					{ offset: 0.9, color: "#0052d940" },
				]),
			},
			emphasis: {
				focus: "series",
			},
			markArea: {
				silent: true,
				itemStyle: {
					opacity: 0.3,
				},
			},
			data: waterLevelData,
		},
		{
			name: "溢洪流量",
			type: "line",
			yAxisIndex: 1,
			lineStyle: {
				width: 3,
			},
			emphasis: {
				focus: "series",
			},
			markArea: {
				silent: true,
				itemStyle: {
					opacity: 0.3,
				},
			},
			data: flowRateData,
		},
	],
});
</script>

<style scoped>
.chart-container {
	width: 100%;
	height: 100%;
	min-height: 260px;
	min-width: 400px;
	top: -295px;
	position: relative;
	margin: auto;
	z-index: 1;
}
</style>
