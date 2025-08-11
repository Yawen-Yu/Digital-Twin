<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>水库基本介绍</template>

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
				<!-- 修改按钮为滚动播报样式 -->
				<div class="scroll-announcement-container">
					<div class="announcement-item">
						五一水库，位于湖北省某市，控制流域面积56km²，总库容2100万m³，兴利库容1060万m³，
						正常水位136.50m，设计洪水位139.80m，校核洪水位142.00m，按50年一遇洪水设计、1000年一遇洪水校核，
						是一座防洪、城市供水、农业灌溉等综合利用的多年调节中型水库。
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import { ref } from "vue";
import BasePanel from "@/components/common/basePanel.vue";
import reservoirCapacity from '@/assets/front/reservoir_capacity.png';
import waterLevel from '@/assets/front/water_level.png';

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const infoItems = ref([
	{
		imagePath: reservoirCapacity,
		text: "总库容: 2100 万m³",
	},
	{
		imagePath: waterLevel,
		text: "设计水位: 139.80 m",
	},
	{
		imagePath: reservoirCapacity,
		text: "兴利库容: 1060 万m³",
	},
	{
		imagePath: waterLevel,
		text: "正常水位: 136.50 m",
	},
]);
</script>

<style scoped>
.content-placeholder {
	position: relative;
	height: auto;
	bottom: 260px;
	left: 20px;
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
}

.info-image {
	width: 40px;
	height: auto;
	margin-right: 10px;
}

.info-text {
	color: white;
	font-size: 12px;
	font-weight: bold;
	display: flex;
	flex-direction: column;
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
	font-size: 14px;
}

.scroll-announcement-container {
	position: absolute;
	top: 80px;
	bottom: 40px;
	left: -10px;
	width: 95%;
	overflow: hidden;
	height: 140px;
	border: 2px solid rgba(255, 255, 255, 0.3);
	border-radius: 10px;
	background: rgba(0, 0, 0, 0.3);
	box-shadow: 0 0 10px rgba(0, 0, 0, 0.5) inset;
}

.announcement-item {
	font-family: "Arial Black", sans-serif;
	color: #fff;
	padding: 0 4px;
	font-size: 13px;
	text-align: justify;
}
</style>
