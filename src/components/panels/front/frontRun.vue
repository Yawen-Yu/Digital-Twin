<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>运维管理</template>

		<template #Panelcontent>
			<div class="content-placeholder">
				<div v-for="(_, index) in infoItems" :key="index">
					<div :id="`gauge-${index}`" class="gauge-chart"></div>
				</div>
			</div>
			<div class="additional-grid">
				<div class="grid-item">
					<div class="grid-text">
						本月累计巡查:<br /><span class="number-style">27</span>
					</div>
				</div>
				<div class="grid-item">
					<div class="grid-text">
						本月待完成巡查:<br /><span class="number-style">30</span>
					</div>
				</div>
				<div class="grid-item">
					<div class="grid-text">
						本月累计处理隐患:<br /><span class="number-style">30</span>
					</div>
				</div>
				<div class="grid-item">
					<div class="grid-text">
						当前待处理隐患:<br /><span class="number-style">30</span>
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import BasePanel from "@/components/common/basePanel.vue";
import * as echarts from "echarts";

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const chartInstances = ref([]);
const infoItems = ref([
	{
		value: 34.4,
		max: 100,
		name: "巡查完成率",
		unit: "%",
	},
	{
		value: 83.3,
		max: 100,
		name: "隐患处理率",
		unit: "%",
	},
]);

onMounted(() => {
	// 使用nextTick确保DOM完全渲染
	nextTick(() => {
		const initCharts = () => {
			chartInstances.value = []; // 清空实例数组
			infoItems.value.forEach((item, index) => {
				const chartDom = document.getElementById(`gauge-${index}`);

				// 添加DOM有效性检查
				if (chartDom && chartDom.offsetWidth > 0) {
					const chart = echarts.init(chartDom);
					chart.setOption({
						tooltip: {
							position: function (point, params, dom, rect, size) {
								return [size.viewSize[0] - size.contentSize[0] - 20, 20];
							},
							show: true,
							trigger: "item",
							formatter: '{a} <span style="color:#55e5f8">{b}: {c}%</span>',
							backgroundColor: "rgba(0,0,0,0.9)",
							borderColor: "#55e5f8",
							borderWidth: 1,
							textStyle: {
								color: "#fff",
								fontSize: 12,
								fontWeight: "bold",
							},
							padding: [10, 15],
							extraCssText:
								"box-shadow: 0 0 10px rgba(85, 229, 248, 0.7); border-radius: 6px; width:140px;",
						},
						series: [
							{
								name: item.name,
								type: "gauge",
								min: 0,
								max: item.max,
								progress: {
									show: true,
									width: 3,
									roundCap: true,
									itemStyle: {
										color: "#55e5f8",
									},
								},
								axisLine: {
									lineStyle: {
										width: 2,
										color: [[1, "rgba(147,163,243,0.8)"]],
									},
								},
								axisTick: {
									show: false,
								},
								axisLabel: {
									show: true,
									distance: 10,
									color: "#55e5f8",
									fontSize: 8,
									fontWeight: "bold",
								},
								splitLine: {
									distance: -15,
									length: 10,
									lineStyle: {
										width: 3,
										color: "#FF6347",
									},
								},
								detail: {
									show: true,
									valueAnimation: true,
									formatter: function (params) {
										return `${item.name}: \n${item.value}${item.unit}`;
									},
									fontSize: 12,
									fontWeight: "bold",
									color: "#fff",
									offsetCenter: [0, 30],
									lineHeight: 15,
								},
								data: [
									{
										value: item.value,
									},
								],
							},
						],
					});
					chartInstances.value.push(chart);
				} else {
					// 延迟重试机制
					setTimeout(initCharts, 100);
				}
			});
		};
		initCharts();
	});
});

// 确保完全销毁实例
onUnmounted(() => {
	chartInstances.value.forEach((chart) => {
		if (chart) {
			chart.dispose();
		}
	});
	chartInstances.value = [];
});
</script>

<style scoped>
.gauge-chart {
	width: 200px;
	height: 180px;
	filter: drop-shadow(0 0 5px rgba(85, 229, 248, 0.5));
	transform: scale(1.05);
	transition: transform 0.3s ease;
}

.gauge-chart:hover {
	transform: scale(1.1);
	filter: drop-shadow(0 0 10px rgba(85, 229, 248, 0.8));
}

.content-placeholder {
	position: relative;
	height: auto;
	bottom: 270px;
	width: 100%;
	margin: 0 auto;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: repeat(2, 1fr);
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
	padding: 0 4px;
	font-size: 16px;
}

.additional-grid {
	position: relative;
	left: 15px;
	top: -295px;
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: repeat(2, 2fr);
	z-index: 1;
}

.grid-item {
	display: flex;
	height: 40px;
	flex-direction: row;
	justify-content: left;
}

.grid-text {
	color: white;
	font-size: 14px;
	font-weight: bold;
	display: flex;
	align-items: center;
	letter-spacing: 1px;
	background: linear-gradient(
		135deg,
		rgba(135, 206, 235, 0.3),
		rgba(70, 130, 180, 0.3)
	);
	border-radius: 8px;
	padding: 4px 8px;
	backdrop-filter: blur(4px);
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
	margin: 8px;
}
</style>
