<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}"
		:mask="''">
		<template #Panelcontent>
			<div class="panel-layout">
				<div class="warning-box" style="top: -530px">
					<span>库区预警</span>
					<span class="underline-text">未达预警级别</span>
				</div>

				<div class="chart-grid" style="top: -510px">
					<div class="chart-item">
						<img :src="rainfallIcon" class="chart-image" />
						<div class="chart-text">
							降雨量 <span class="number-style">50mm</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="inflowIcon" class="chart-image" />
						<div class="chart-text">
							入库流量 <span class="number-style">490m³/s</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="reservoirIcon" class="chart-image" />
						<div class="chart-text">
							库水位 <span class="number-style">29.76m</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="outflowIcon" class="chart-image" />
						<div class="chart-text">
							出库流量 <span class="number-style">230m³/s</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="floodIcon" class="chart-image" />
						<div class="chart-text">
							库区淹没 <span class="number-style">0.00km²</span>
						</div>
					</div>
				</div>

				<div class="warning-box" style="top: -400px">
					<span>下游预警</span>
					<span class="underline-text">未达预警级别</span>
				</div>

				<div class="chart-grid" style="top: -505px">
					<div class="chart-item">
						<img :src="inflowIcon" class="chart-image" />
						<div class="chart-text">
							断面流量 <span class="number-style">15.43m³/s</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="reservoirIcon" class="chart-image" />
						<div class="chart-text">
							断面水位 <span class="number-style">4.92m</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="overEmbankmentIcon" class="chart-image" />
						<div class="chart-text">
							超堤顶 <span class="number-style">0.00m</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="protectedAreaInundationIcon" class="chart-image" />
						<div class="chart-text">
							保护区淹没 <span class="number-style">0.00km²</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="criticalFacilitiesIcon" class="chart-image" />
						<div class="chart-text">
							重要设施 <span class="number-style">0.00km²</span>
						</div>
					</div>
				</div>

				<div class="warning-box" style="top: -270px">
					<span>工情告警</span>
				</div>

				<div class="chart-grid" style="top: -500px">
					<div class="chart-item">
						<img :src="safetyComprehensiveIcon" class="chart-image" />
						<div class="chart-text">
							安全综合度 <span class="number-style">100</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="verticalDisplacementIcon" class="chart-image" />
						<div class="chart-text">
							垂直位移 <span class="number-style">0.00m</span>
						</div>
					</div>
					<div class="chart-item">
						<img :src="horizontalDisplacementIcon" class="chart-image" />
						<div class="chart-text">
							水平位移 <span class="number-style">0.00m</span>
						</div>
					</div>
				</div>

				<div class="warning-box" style="top: -180px">
					<span>预警通知</span>
				</div>

				<div
					class="chart-grid"
					style="top: -495px; column-gap: 40px; left: 10px">
					<div class="chart-item" style="width: 150px">
						<img :src="currentAlertIcon" class="chart-image" />
						<div class="chart-text">
							当前预警：<span class="number-style" style="font-size: 20px"
								>8</span
							>
						</div>
					</div>
					<div class="chart-item" style="width: 150px">
						<img :src="processedAlertIcon" class="chart-image" />
						<div class="chart-text">
							已处理：<span class="number-style" style="font-size: 20px"
								>4</span
							>
						</div>
					</div>
				</div>

				<div class="scroll-announcement-container">
					<div class="announcement-item">
						预警级别：II级<br />
						预警时间:2025-04-12 16:42:05<br />
						预警类型:雨量预警<br />
						预警信息:1小时雨量45.2mm，3小时雨量63.2mm
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import BasePanel from "@/components/common/basePanel.vue";
import rainfallIcon from '@/assets/yu/rainfall.svg';
import inflowIcon from '@/assets/yu/inflow.svg';
import reservoirIcon from '@/assets/yu/reservoir_level.svg';
import outflowIcon from '@/assets/yu/outflow.svg';
import floodIcon from '@/assets/yu/reservoir_inundation.svg';
import overEmbankmentIcon from '@/assets/yu/over_embankment.svg';
import protectedAreaInundationIcon from '@/assets/yu/protected_area_inundation.svg';
import criticalFacilitiesIcon from '@/assets/yu/critical_facilities.svg';
import safetyComprehensiveIcon from '@/assets/yu/safety_comprehensive.svg';
import verticalDisplacementIcon from '@/assets/yu/vertical_displacement.svg';
import horizontalDisplacementIcon from '@/assets/yu/horizontal_displacement.svg';
import currentAlertIcon from '@/assets/yu/current_alert.svg';
import processedAlertIcon from '@/assets/yu/processed_alert.svg';

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});
</script>

<style scoped>
.announcement-item {
	font-family: "Arial Black", sans-serif;
	background: #ffff;
	text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
	padding: 0 4px;
	font-size: 14px;
	font-weight: bold;
	z-index: 1;
}

.scroll-announcement-container {
	position: absolute;
	top: -100px;
	height: 90px;
	bottom: 40px;
	left: 20px;
	width: 90%;
	overflow: hidden;
	border: 2px solid rgba(255, 255, 255, 0.3);
	border-radius: 10px;
	background: rgba(0, 0, 0, 0.3);
	box-shadow: 0 0 10px rgba(0, 0, 0, 0.5) inset;
	z-index: 1;
}

.chart-grid {
	position: relative;
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 5px;
	right: 10px;
	padding: 20px;
	z-index: 1;
}

.chart-item {
	display: flex;
	align-items: center;
	width: 130px;
	height: 30px;
	gap: 5px;
	padding: 10px;
	margin-bottom: 10px;
}

.chart-image {
	width: 35px;
	height: auto;
	object-fit: cover;
	border-radius: 6px;
}

.chart-text {
	font-size: 14px;
	color: #fff;
	flex: 1;
}

.panel-layout {
	position: relative;
	height: 100%;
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

.warning-box {
	transition: all 0.3s ease;
	height: 25px;
	width: 86%;
	border-radius: 8px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 14px;
	background: rgba(128, 128, 128, 0.2);
	border: 2px solid rgba(128, 128, 128, 0.2);
	color: rgb(255, 255, 255);
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	margin-bottom: 15px;
	position: absolute;
	top: -530px;
	left: 20px;
	z-index: 1;
	padding: 0 15px;
}

.warning-box span {
	text-align: left;
}

.warning-box .underline-text {
	text-decoration: underline;
	color: #ffc000;
}

.base-panel-container :deep(.background) {
	height: 540px;
	width: auto;
}

::v-deep(.panel-title) {
	display: none !important;
}
</style>
