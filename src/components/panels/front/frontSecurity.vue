<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>安全监测</template>

		<template #Panelcontent>
			<div class="header-image">
				<img :src="securityDefault" class="header-img" />
				<div class="security-score">
					安全得分
					<span class="number-style" style="font-size: 20px">94.64 / 100</span>
				</div>
			</div>

			<div class="content-placeholder">
				<div class="info-item" v-for="(item, index) in infoItems" :key="index">
					<img :src="item.imagePath" class="info-image" />
					<div class="info-text">
						{{ item.text.split(" ")[0] }}
						<span class="number-style">{{ item.text.split(" ")[1] }}</span>
					</div>
				</div>
			</div>
			<div ref="chartRef" class="chart-container"></div>
		</template>
	</BasePanel>
</template>

<script setup>
import { ref} from "vue";
import BasePanel from "@/components/common/basePanel.vue";
import securityDefault from '@/assets/front/security_pass.png';
import dailyCheck from '@/assets/front/daily_check.svg';
import seepageSafety from '@/assets/front/seepage_safety.svg';
import qualityRisk from '@/assets/front/quality_risk.svg';
import floodControl from '@/assets/front/flood_control.svg';
import metalStructure from '@/assets/front/metal_structure.svg';
import securityCheck from '@/assets/front/security_check.svg';

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const infoItems = ref([
	{
		imagePath: dailyCheck,
		text: "日常巡查 92.38",
	},
	{
		imagePath: securityCheck,
		text: "安全监测 85.27",
	},
	{
		imagePath: seepageSafety,
		text: "渗流安全 98.76",
	},
	{
		imagePath: qualityRisk,
		text: "工程质量 93.75",
	},
	{
		imagePath: floodControl,
		text: "防洪能力 97.52",
	},
	{
		imagePath: metalStructure,
		text: "金属结构 93.52",
	},
]);
</script>

<style scoped>
.content-placeholder {
	position: relative;
	bottom: 245px;
	left: 53%;
	transform: translateX(-50%);
	margin: -1vh auto;
	display: grid;
	grid-template-columns: repeat(3, minmax(120px, 1fr));
	gap: clamp(5px, 1vw, 10px);
	z-index: 1;
}

.info-item {
	display: flex;
	align-items: center;
	height: 40px;
	margin-top: 5px;
	gap: 5px;
}

.info-image {
	width: 35px;
	height: auto;
}

.info-text {
	color: white;
	font-size: 14px;
	font-weight: bold;
	display: flex;
	flex-direction: column;
	line-height: 1.2;
}

.security-score {
	font-family: "Orbitron", sans-serif;
	background: linear-gradient(90deg, #00d2ff 0%, #3a7bd5 50%, #8700ff 100%);
	text-shadow: 0 0 10px rgba(0, 210, 255, 0.8), 0 0 20px rgba(58, 123, 213, 0.6);
	transform: skew(-10deg);
	display: inline-block;
	background-clip: text;
	-webkit-background-clip: text;
	color: transparent;
	font-size: 24px;
	font-weight: bold;
	letter-spacing: 1px;
	position: relative;
	padding: 0 10px;
	animation: glow 2s ease-in-out infinite alternate;
}

@keyframes glow {
	from {
		text-shadow: 0 0 5px #00d2ff, 0 0 10px #3a7bd5;
	}
	to {
		text-shadow: 0 0 10px #00d2ff, 0 0 20px #3a7bd5;
	}
}

.number-style {
	width: 140%;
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

.header-image {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: right;
	bottom: 260px;
	left: 30px;
	width: 100%;
	box-sizing: border-box;
	z-index: 1;
}

.header-img {
	width: 120px;
	height: auto;
	margin-right: 20px;
}
</style>
