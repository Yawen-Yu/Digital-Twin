<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>实时雨情</template>

		<template #Panelcontent>
			<div ref="chartRef" class="chart-container"></div>
			<select v-model="selectedOption" class="time-select" @mousedown.stop>
				<option
					v-for="option in timeOptions"
					:key="option.value"
					:value="option.value">
					{{ option.label }}
				</option>
			</select>
		</template>
	</BasePanel>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import * as echarts from "echarts";
import BasePanel from "@/components/common/basePanel.vue";

const selectedOption = ref("24h");
const timeOptions = ref([
	{ value: "24h", label: "近24小时" },
	{ value: "7d", label: "近7天" },
	{ value: "30d", label: "近30天" },
]);

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const generateXAxisLabels = (timeRange, dataLength) => {
	const now = new Date();
	if (timeRange === "7d") {
		return ["周一", "周二", "周三", "周四", "周五", "周六", "周日"].slice(
			0,
			dataLength
		);
	} else if (timeRange === "30d") {
		return Array.from({ length: dataLength }, (_, i) => `第${i + 1}天`);
	}
	return Array.from({ length: dataLength }, (_, i) => {
		const date = new Date(now);
		date.setHours(date.getHours() - (dataLength - 1 - i) * 4);
		return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
	});
};

const chartRef = ref(null);
const chartInstance = ref(null);

watch(selectedOption, (newVal) => {
	if (chartInstance.value) {
		const dataPoints = newVal === "7d" ? 7 : newVal === "30d" ? 30 : 6;
		const newRainfall = Array.from({ length: dataPoints }, () =>
			Math.floor(Math.random() * 30)
		);
		chartInstance.value.setOption({
			xAxis: {
				data: generateXAxisLabels(newVal, dataPoints),
			},
			series: [
				{ data: newRainfall },
				{ data: newRainfall.map((v) => v * 2 + Math.random() * 10) },
			],
		});
	}
});

onMounted(() => {
	if (chartRef.value) {
		chartInstance.value = echarts.init(chartRef.value);
		const rainfallData = [5, 15, 23, 18, 12, 8];
		const flowData = rainfallData.map((v) => v * 2 + Math.random() * 10);
		chartInstance.value.setOption(
			getRainfallFlowOption(rainfallData, flowData)
		);
	}
});

onBeforeUnmount(() => {
	if (chartInstance.value) {
		chartInstance.value.dispose();
	}
});

const getRainfallFlowOption = (rainfallData) => {
	const cumulativeRainfall = [];
	let sum = 0;
	for (let i = 0; i < rainfallData.length; i++) {
		sum += rainfallData[i];
		cumulativeRainfall.push(sum);
	}

	return {
		tooltip: {
			trigger: "axis",
			axisPointer: { type: "cross" },
			position: ["40%", "10%"],
			backgroundColor: "rgba(0,0,0,0.7)",
			borderColor: "#37A2FF",
			textStyle: { color: "#fff" },
			valueFormatter: (value) => value.toFixed(2),
		},
		legend: {
			data: ["降雨量", "累积降雨量"],
			textStyle: { color: "#fff" },
			top: 30,
		},
		dataZoom: [
			{
				show: true,
				realtime: true,
				start: 0,
				end: 100,
			},
		],
		xAxis: {
			type: "category",
			boundaryGap: false,
			data: generateXAxisLabels(selectedOption.value, rainfallData.length),
			axisLabel: { color: "#fff" },
		},
		grid: {
			left: 65,
		},
		yAxis: [
			{
				type: "value",
				name: "雨水量 (mm)",
				nameTextStyle: {
					color: "#fff",
					fontWeight: "bold",
				},
				axisLabel: {
					color: "#fff",
					fontWeight: "bold",
					margin: 5,
				},
				min: 0,
				max: Math.max(...cumulativeRainfall) + 10,
				offset: 25,
			},
		],
		series: [
			{
				name: "降雨量",
				type: "line",
				yAxisIndex: 0,
				data: rainfallData,
				itemStyle: {
					color: "#8CF7D9",
				},
				lineStyle: {
					color: "#8CF7D9",
					width: 3,
					shadowColor: "#0A8A72",
					shadowBlur: 10,
				},
				areaStyle: {
					color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
						{ offset: 0, color: "#8CF7D9" },
						{ offset: 1, color: "#0A8A72" },
					]),
				},
				symbol: "circle",
				symbolSize: 8,
				emphasis: {
					scale: 1.5,
					focus: "series",
					itemStyle: {
						color: "#FF5500",
					},
				},
				smooth: true,
			},
			{
				name: "累积降雨量",
				type: "bar",
				yAxisIndex: 0,
				data: cumulativeRainfall,
				itemStyle: {
					color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
						{ offset: 0, color: "#00f2fe" },
						{ offset: 1, color: "#0052d9" },
					]),
				},
			},
		],
	};
};
</script>

<style scoped>
.time-select {
	position: absolute;
	top: 42px;
	right: 10px;
	background: rgba(255, 255, 255, 0.1);
	border: 1px solid rgba(255, 255, 255, 0.3);
	color: white;
	padding: 4px 8px;
	border-radius: 6px;
	z-index: 1;
}

.time-select:focus {
	outline: 1px solid #3a7bd5;
}

.time-select:hover {
	border-color: #3a7bd5;
}

.time-select option {
	background: #2a2a2a;
	color: white;
	padding: 8px;
}

.chart-container {
	width: 100%;
	height: 250px;
	min-height: 220px;
	top: -285px;
	position: relative;
	margin: auto;
	z-index: 1;
}
</style>
