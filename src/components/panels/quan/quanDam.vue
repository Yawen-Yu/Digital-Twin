<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>大坝安全监测</template>
		<template #Panelcontent>
			<div class="grid-container">
				<div class="grid-row">
					<div class="grid-col" style="width: 160px">
						<div class="icon-text">
							<img :src="horizontalDisplacement" class="status-icon" />
							<span>水平位移量<br />(垂直于大坝)</span>
						</div>
					</div>
					<div class="grid-col">
						最近监测最大值: <span class="art-text">20mm</span><br />
						最大值监测设备: <span class="art-text">103042</span>
					</div>
				</div>

				<div class="grid-row">
					<div class="grid-col" style="width: 160px">
						<div class="icon-text">
							<img :src="horizontalDisplacement" class="status-icon" />
							<span>水平位移量<br />(平行于大坝)</span>
						</div>
					</div>
					<div class="grid-col">
						最近监测最大值: <span class="art-text">-9mm</span><br />
						最大值监测设备: <span class="art-text">103042</span>
					</div>
				</div>

				<div class="grid-row">
					<div class="grid-col" style="width: 160px">
						<div class="icon-text">
							<img :src="verticalDisplacement" class="status-icon" />
							<span>垂直位移量</span>
						</div>
					</div>
					<div class="grid-col">
						最近监测最大值: <span class="art-text">28mm</span><br />
						最大值监测设备: <span class="art-text">103042</span>
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import BasePanel from "@/components/common/basePanel.vue";
import horizontalDisplacement from '@/assets/quan/horizontal_displacement.svg';
import verticalDisplacement from '@/assets/quan/vertical_displacement.svg';

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});
</script>

<style scoped>
.grid-container {
	position: relative;
	bottom: 260px;
	display: grid;
	grid-template-rows: repeat(3, 1fr);
	gap: 1px;
	background: transparent;
	margin: 12px;
	z-index: 1;
}

.grid-row {
	width: 400px;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 1px;
	background: transparent;
	position: relative;
}

.grid-row:not(:last-child)::after {
	content: "";
	position: absolute;
	bottom: 8px;
	width: 95%;
	height: 1px;
	background: rgba(255, 255, 255, 0.5);
}

.grid-col:not(:last-child)::after {
	content: "";
	position: absolute;
	right: 235px;
	height: 80%;
	width: 1px;
	background: rgba(255, 255, 255, 0.5);
}

.grid-col {
	width: 210px;
	height: 70px;
	font-size: 14px;
	font-weight: bold;
	background: transparent;
	align-items: center;
	color: #fff;
	display: grid;
	grid-template-columns: 1fr 1fr;
	align-items: start;
}

.icon-text {
	font-size: 14px;
	font-weight: bold;
	display: flex;
	align-items: center;
	gap: 8px;
	color: #fff;
	grid-column: 1;
	min-width: 140px;
}

.status-icon {
	width: 50px;
	height: 50px;
}

.art-text {
	font-family: "Arial Black", sans-serif;
	background: linear-gradient(45deg, #93a3f3, #55e5f8);
	text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	transform: skew(-5deg);
	display: inline-block;
	background-clip: text;
	-webkit-background-clip: text;
	grid-column: 2;
	padding: 0px 5px;
	color: transparent;
	width: fit-content;
	vertical-align: middle;
	line-height: 1.4;
}

.grid-col br {
	display: none;
}
</style>
