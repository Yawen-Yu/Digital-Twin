<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>责任人详情</template>
		<template #Panelcontent>
			<div class="grid-container">
				<div class="grid-row">
					<div class="grid-col" style="width: 160px">
						<div class="icon-text">
							<img :src="responsiblePersonIcon" class="status-icon" />
							<span class="art-text-name">张三</span>
						</div>
					</div>
					<div class="grid-col">
						<div class="art-text-control">水库安全政府负责人</div>
						<div class="art-text-name" style="font-size: 14px">
							湖北省某市人民政府
						</div>
						<div class="art-text-name" style="font-size: 12px; color: #fff">
							13623415789
						</div>
					</div>
				</div>

				<div class="grid-row">
					<div class="grid-col" style="width: 160px">
						<div class="icon-text">
							<img :src="responsiblePersonIcon" class="status-icon" />
							<span class="art-text-name">李四</span>
						</div>
					</div>
					<div class="grid-col">
						<div class="art-text-control">主管单位责任人</div>
						<div class="art-text-name" style="font-size: 14px">
							湖北省某市水利局
						</div>
						<div class="art-text-name" style="font-size: 12px; color: #fff">
							13623415789
						</div>
					</div>
				</div>

				<div class="grid-row">
					<div class="grid-col" style="width: 160px">
						<div class="icon-text">
							<img :src="responsiblePersonIcon" class="status-icon" />
							<span class="art-text-name">王二</span>
						</div>
					</div>
					<div class="grid-col">
						<div class="art-text-control">管理单位责任人</div>
						<div class="art-text-name" style="font-size: 14px">
							湖北省五一水库管理所
						</div>
						<div class="art-text-name" style="font-size: 12px; color: #fff">
							13623415789
						</div>
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import BasePanel from "@/components/common/basePanel.vue";
import responsiblePersonIcon from '@/assets/zhi/responsible-person.svg';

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
	bottom: 270px;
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
	bottom: 10px;
	width: 95%;
	height: 1px;
	background: rgba(255, 255, 255, 0.5);
}

.grid-col:not(:last-child)::after {
	content: "";
	position: absolute;
	right: 235px;
	bottom: 20px;
	height: 80%;
	width: 1px;
	background: rgba(255, 255, 255, 0.5);
}

.grid-col {
	width: 210px;
	height: 80px;
	font-size: 14px;
	background: transparent;
	align-items: left;
	color: #fff;
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
}

.grid-col > div {
	line-height: 1.4;
}

.icon-text {
	font-size: 14px;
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

.art-text-control {
	font-family: "Arial Black", sans-serif;
	background: linear-gradient(45deg, #6b9fff, #1e6de2);
	text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	transform: skew(-5deg);
	display: inline-block;
	background-clip: text;
	-webkit-background-clip: text;
	grid-column: 2;
	color: transparent;
	width: fit-content;
	vertical-align: middle;
	line-height: 1.4;
}

.art-text-name {
	font-family: "Arial Black", sans-serif;
	font-size: 18px;
	transform: skew(-5deg);
	display: inline-block;
	grid-column: 2;
	padding: 0px 5px;
	color: #fff;
	width: fit-content;
	vertical-align: middle;
	line-height: 1.4;
}

.grid-col br {
	display: none;
}
</style>
