<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>库容曲线</template>
		<template #Panelcontent>
			<div class="panel-content-wrapper">
				<div class="content-placeholder">
					近期复核时间
					<span class="number-style">{{ currentDate }}</span> 总库容
					<span class="number-style">2200m³</span>
				</div>
				<div ref="chartRef" class="chart-container"></div>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import * as echarts from "echarts";
import { ref, onMounted, onBeforeUnmount } from "vue";
import BasePanel from "@/components/common/basePanel.vue";

const currentDate = ref("");
const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const chartRef = ref(null);
const chartInstance = ref(null);

onMounted(() => {
	const date = new Date();
	currentDate.value = `${date.getFullYear()}-${(date.getMonth() + 1)
		.toString()
		.padStart(2, "0")}-${date.getDate().toString().padStart(2, "0")}`;
	const resizeObserver = new ResizeObserver(() => {
		if (chartRef.value?.clientWidth > 0 && chartRef.value?.clientHeight > 0) {
			if (!chartInstance.value) {
				chartInstance.value = echarts.init(chartRef.value);
				const waterLevelData = [0, 4, 8, 12, 16, 20, 24];
				const capacityData = [0, 1450, 1900, 1980, 1990, 2200, 2300];
				chartInstance.value.setOption(
					getCapacityOption(waterLevelData, capacityData)
				);
			}
		}
	});

	if (chartRef.value) {
		resizeObserver.observe(chartRef.value);
	}

	onBeforeUnmount(() => {
		resizeObserver.disconnect();
		if (chartInstance.value && !chartInstance.value.isDisposed()) {
			chartInstance.value.dispose();
			chartInstance.value = null;
		}
	});
});

const getCapacityOption = (waterLevelData, capacityData) => {
	return {
		tooltip: {
			trigger: "axis",
			axisPointer: { type: "cross" },
			position: ["40%", "10%"],
			backgroundColor: "rgba(0,0,0,0.7)",
			borderColor: "#37A2FF",
			textStyle: { color: "#fff" },
			formatter: function (params) {
				return `水位: ${params[0].value}m<br>库容: ${params[1].value}万m³`;
			},
		},
		legend: {
			data: ["水位", "库容"],
			textStyle: { color: "#fff" },
			top: 30,
		},
		xAxis: {
			type: "category",
			boundaryGap: false,
			data: waterLevelData,
			axisLabel: {
				alignTo: "middle",
				color: "#fff",
				formatter: "{value}m",
			},
			name: "水位(m)",
			nameLocation: "center",
			nameGap: 0,
			nameTextStyle: {
				color: "#fff",
				fontWeight: "bold",
				padding: [25, 0, 0, 0],
			},
			offset: 0,
		},
		grid: {
			left: 50,
		},
		yAxis: [
			{
				type: "value",
				name: "库容(万m³)",
				nameTextStyle: {
					color: "#fff",
					fontWeight: "bold",
				},
				axisLabel: {
					color: "#fff",
					fontWeight: "bold",
					margin: 0,
				},
				offset: 10,
			},
		],
		series: [
			{
				name: "水位",
				type: "line",
				yAxisIndex: 0,
				data: waterLevelData,
				itemStyle: {
					color: "#37A2FF",
				},
				lineStyle: {
					color: "#37A2FF",
					width: 3,
					shadowColor: "rgba(55,162,255,0.5)",
					shadowBlur: 10,
				},
				symbol: "circle",
				symbolSize: 8,
				emphasis: {
					scale: 1.5,
					focus: "series",
					itemStyle: {
						color: "#0066CC",
					},
				},
				smooth: true,
			},
			{
				name: "库容",
				type: "line",
				yAxisIndex: 0,
				data: capacityData,
				itemStyle: {
					color: "#FFD700",
				},
				lineStyle: {
					color: "#FFD700",
					width: 3,
				},
				areaStyle: {
					color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
						{ offset: 0, color: "rgba(255,121,0,0.3)" },
						{ offset: 1, color: "rgba(255,121,0,0.1)" },
					]),
				},
			},
		],
	};
};
</script>

<style scoped>
.panel-content-wrapper {
	position: relative;
	padding: 15px;
	height: 100%;
	top: -280px;
	z-index: 1;
}

.content-placeholder {
	width: 100%;
	color: white;
	font-size: 16px;
	font-weight: bold;
	background: rgba(128, 128, 128, 0.3);
	backdrop-filter: blur(5px);
	border-radius: 4px;
	text-align: center;
	margin-bottom: -15px;
	margin-top: 5px;
}

.chart-container {
	left: -15px;
	width: 115%;
	height: 250px;
	min-height: 210px;
}

.number-style {
	font-family: "Arial Black", sans-serif;
	background: linear-gradient(45deg, #93a3f3, #55e5f8);
	text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	transform: skew(-5deg);
	display: inline-block;
	background-clip: text;
	-webkit-background-clip: text;
	color: transparent;
	padding: 0 4px;
	font-size: 16px;
}
</style>
