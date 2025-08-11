<template>
	<BasePanel
		:class="[$attrs.class]"
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>安全鉴定</template>

		<template #Panelcontent>
			<div class="content-placeholder">
				<div class="info-item" v-for="(item, index) in infoItems" :key="index">
					<img
						:src="item.imagePath"
						class="info-image"
						:alt="`示意图-${item.text.substring(0, 4)}`" />
					<div class="info-text">
						{{ item.text.split(':')[0] }}:
						<span
							:class="
								item.text.includes('二类坝')
									? 'dam-class-style'
									: 'number-style'
							">
							{{ item.text.split(':')[1] }}
						</span>
					</div>
				</div>
				<div class="report-box" @click="openPdf('安全监测报告')">
					安全监测报告
				</div>
				<div class="additional-grid">
					<div class="grid-item">
						<img :src="monthReport" class="grid-image" />
						<div class="grid-text">
							月报数量:<br /><span class="number-style">27</span>
						</div>
					</div>
					<div class="grid-item">
						<img :src="yearReport" class="grid-image" />
						<div class="grid-text">
							年报数量:<br /><span class="number-style">3</span>
						</div>
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
	<BaseFileDialog
		v-if="showFileDialog"
		:pdfUrl="currentPdf"
		@close="showFileDialog = false" />
</template>

<script setup>
import { ref } from 'vue';
import BasePanel from '@/components/common/basePanel.vue';
import BaseFileDialog from '@/components/common/baseFileDialog.vue';
import monthReport from '@/assets/guan/monthly_report.svg';
import yearReport from '@/assets/guan/annual_report.svg';
import securityTime from '@/assets/guan/inspection_time.svg';
import securityTimeDelay from '@/assets/guan/inspection_time_delayed.svg';
import securityResult from '@/assets/guan/inspection_result.svg';
import securityCheck from '@/assets/files/safety-inspection-report.pdf';

const showFileDialog = ref(false);
const currentPdf = ref('');

const pdfResources = {
	安全监测报告: securityCheck,
};

const openPdf = (lawName) => {
	currentPdf.value = pdfResources[lawName];
	showFileDialog.value = true;
};

const infoItems = ref([
	{
		imagePath: securityTime,
		text: '鉴定时间: 2025',
	},
	{
		imagePath: securityTimeDelay,
		text: '下次鉴定: 2027',
	},
	{
		imagePath: securityResult,
		text: '鉴定结果: 二类坝',
	},
]);

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});
</script>

<style scoped>
.content-placeholder {
	position: relative;
	height: auto;
	bottom: 240px;
	left: 0px;
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	z-index: 1;
}

.info-item {
	display: flex;
	align-items: center;
	height: 40px;
	flex-direction: column;
	justify-content: center;
}

.info-image {
	width: 40px;
	height: auto;
	margin-right: 10px;
	margin-bottom: 5px;
}

.info-text {
	color: white;
	font-size: 14px;
	display: flex;
	align-items: center;
	gap: 4px;
}

.number-style {
	font-family: 'Arial Black', sans-serif;
	background: linear-gradient(45deg, #93a3f3, #55e5f8);
	text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	transform: skew(-5deg);
	display: inline-block;
	background-clip: text;
	-webkit-background-clip: text;
	color: transparent;
	padding: 0 4px;
	font-size: 18px;
}

.dam-class-style {
	font-weight: bold;
	font-family: 'Arial Black', sans-serif;
	background: linear-gradient(45deg, #00ff00, #00cc00);
	text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
	transform: skew(-5deg);
	display: inline-block;
	background-clip: text;
	-webkit-background-clip: text;
	color: transparent;
	padding: 0 4px;
	font-size: 18px;
}

.report-box {
	text-align: center;
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	height: 40px;
	width: 280%;
	border-radius: 8px;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 14px;
	background: rgba(128, 128, 128, 0.2);
	border: 2px solid rgba(128, 128, 128, 0.2);
	color: rgb(255, 255, 255);
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	margin: 30px 10% 0;
	padding: 0 15px;
	z-index: 1;
	backdrop-filter: none;
}

.report-box:hover {
	background: rgba(128, 128, 128, 0.4);
	border-color: rgba(255, 255, 255, 0.3);
	box-shadow:
		0 0 8px rgba(255, 255, 255, 0.4),
		0 0 15px rgba(255, 255, 255, 0.3) inset;
	transform: translateY(-2px);
}

.additional-grid {
	position: relative;
	height: auto;
	margin: 90px 10% 0;
	left: -140px;
	width: 300%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	z-index: 1;
}

.grid-item {
	display: flex;
	align-items: center;
	height: 40px;
	flex-direction: row;
	justify-content: center;
}

.grid-image {
	width: 40px;
	height: auto;
	margin-right: 10px;
	margin-bottom: 0;
}

.grid-text {
	color: white;
	font-size: 14px;
	display: flex;
	align-items: center;
}
</style>
