<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>报警事件</template>
		<template #Panelcontent>
			<div class="content-placeholder">
				<div class="info-item" v-for="(item, index) in infoItems" :key="index">
					<img
						:src="item.imagePath"
						class="info-image"
						:alt="`示意图-${item.text.substring(0, 4)}`" />
					<div class="info-text">
						{{ item.text.split(":")[0] }}:
						<span class="number-style">{{ item.text.split(":")[1] }}</span>
					</div>
				</div>
			</div>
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
import securityAlertSelectedIcon from '@/assets/bottomMenu/warning-selected.png';
import inspectionSelectedIcon from '@/assets/bottomMenu/inspection-selected.png';

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const infoItems = ref([
	{
		imagePath: securityAlertSelectedIcon,
		text: "空间安防告警: 20% 15/72",
	},
	{
		imagePath: inspectionSelectedIcon,
		text: "安全监测告警: 35% 32/92",
	},
]);
const selectedOption = ref("1d");
const timeOptions = ref([
	{ value: "1d", label: "近1天" },
	{ value: "1w", label: "近1周" },
	{ value: "1m", label: "近1月" },
]);

function generateWarningData(timeRange) {
	const now = new Date();
	if (timeRange === "1d") {
		// 生成一天的数据，每4小时一个点
		return Array.from({ length: 6 }, (_, i) => {
			const hours = i * 4;
			return `${hours}:00`;
		});
	} else if (timeRange === "1w") {
		// 生成一周的数据，每天一个点
		return Array.from({ length: 7 }, (_, i) => {
			const date = new Date(now);
			date.setDate(date.getDate() - (6 - i));
			return date.getMonth() + 1 + "/" + date.getDate();
		});
	} else if (timeRange === "1m") {
		// 生成一月的数据，每周一个点
		return Array.from({ length: 4 }, (_, i) => {
			return `第${i + 1}周`;
		});
	}
	// 默认返回一天的数据
	return Array.from({ length: 6 }, (_, i) => {
		const hours = i * 4;
		return `${hours}:00`;
	});
}

const generateChartData = () => {
	const xAxisData = generateWarningData(selectedOption.value);
	return {
		xAxisData,
		warningData: xAxisData.map(() => Math.floor(2 + Math.random() * 10)),
		monitorData: xAxisData.map(() => Math.floor(2 + Math.random() * 10)),
	};
};

watch(selectedOption, () => {
	if (chartInstance.value) {
		const { xAxisData, warningData, monitorData } = generateChartData();

		chartInstance.value.setOption({
			xAxis: {
				data: xAxisData,
			},
			series: [
				{
					name: "空间安防",
					data: warningData,
				},
				{
					name: "安全监测",
					data: monitorData,
				},
			],
		});
	}
});

const chartRef = ref(null);
const chartInstance = ref(null);

const getWarningOption = () => {
	const { xAxisData, warningData, monitorData } = generateChartData();
	return {
		grid: {
			top: 40,
			left: "10%",
			right: "10%",
			bottom: 10,
			containLabel: true,
		},
		legend: {
			show: true,
			textStyle: {
				color: "#fff",
				fontWeight: "bold",
			},
			top: 10,
			itemGap: 20,
		},
		xAxis: {
			type: "category",
			boundaryGap: false,
			data: xAxisData,
			axisLabel: {
				color: "#fff",
				fontWeight: "bold",
				fontSize: 12,
			},
			axisLine: {
				lineStyle: {
					color: "#00f2fe",
				},
			},
		},
		yAxis: {
			type: "value",
			axisLabel: {
				color: "#fff",
				fontWeight: "bold",
				fontSize: 12,
				margin: 25,
			},
			axisLine: {
				lineStyle: {
					color: "#00f2fe",
				},
			},
			splitLine: {
				lineStyle: {
					color: "rgba(0, 242, 254, 0.2)",
				},
			},
		},
		series: [
			{
				name: "空间安防",
				type: "bar",
				barWidth: 15,
				itemStyle: {
					color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
						{ offset: 0, color: "#00f2fe" },
						{ offset: 1, color: "#0052d9" },
					]),
					borderRadius: [5, 5, 0, 0],
					shadowColor: "rgba(0, 242, 254, 0.5)",
					shadowBlur: 10,
				},
				data: warningData,
				animationDelay: function (idx) {
					return idx * 100;
				},
			},
			{
				name: "安全监测",
				type: "bar",
				barWidth: 15,
				itemStyle: {
					color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
						{ offset: 0, color: "#8CF7D9" },
						{ offset: 1, color: "#0A8A72" },
					]),
					borderRadius: [5, 5, 0, 0],
					shadowColor: "rgba(140, 247, 217, 0.5)",
					shadowBlur: 10,
				},
				data: monitorData,
				animationDelay: function (idx) {
					return idx * 100 + 50;
				},
			},
		],
		tooltip: {
			show: true,
			trigger: "axis",
			axisPointer: {
				type: "shadow",
				shadowStyle: {
					color: "rgba(0, 242, 254, 0.3)",
				},
			},
			formatter: function (params) {
				let result = `时间: ${params[0].name}<br/>`;
				params.forEach((item) => {
					result += `${item.marker} ${item.seriesName}: ${item.value}<br/>`;
				});
				return result;
			},
		},
		animationEasing: "elasticOut",
		animationDelayUpdate: function (idx) {
			return idx * 5;
		},
	};
};

onMounted(() => {
	const resizeObserver = new ResizeObserver(() => {
		if (chartRef.value?.clientWidth > 0 && chartRef.value?.clientHeight > 0) {
			if (!chartInstance.value) {
				chartInstance.value = echarts.init(chartRef.value);
				chartInstance.value.setOption(getWarningOption());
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
</script>

<style scoped>
.time-select {
	position: absolute;
	top: 95px;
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

.content-placeholder {
	position: relative;
	height: auto;
	bottom: 255px;
	left: 15px;
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	z-index: 1;
}

.info-item {
	display: flex;
	align-items: center;
	height: 40px;
	width: 200px;
}

.info-image {
	width: 40px;
	height: auto;
	margin-right: 10px;
}

.info-text {
	color: white;
	font-size: 14px;
	font-weight: bold;
	display: flex;
	flex-direction: column;
	line-height: 1.2;
}

.chart-container {
	right: 30px;
	bottom: 255px;
	width: 430px;
	height: 190px;
	z-index: 1;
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
	font-size: 16px;
}
</style>
