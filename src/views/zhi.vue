<template>
	<div class="main-container">
		<div id="header-bg">
			<HeaderMenu />
		</div>
		<div class="panel-container">
			<component
				v-for="(panel, index) in panelsConfig"
				:is="panel.component"
				:key="index"
				:class="panel.positionClass"
				:panel-scale="currentScale" />
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import HeaderMenu from '@/components/menu/headerMenu.vue';
import ZhiPersons from '@/components/panels/zhi/zhiPersons.vue';
import ZhiDuty from '@/components/panels/zhi/zhiDuty.vue';
import ZhiLaw from '@/components/panels/zhi/zhiLaw.vue';
import ZhiGroup from '@/components/panels/zhi/zhiGroup.vue';
import LawAction from '@/components/panels/yu/lawAction.vue';

const currentScale = ref(1.1);
const panelsConfig = [
	{ component: ZhiPersons, positionClass: 'left-panel' },
	{ component: ZhiDuty, positionClass: 'left-middle-panel' },
	{ component: LawAction, positionClass: 'left-low-panel' },
	{ component: ZhiGroup, positionClass: 'right-panel' },
	{ component: ZhiLaw, positionClass: 'right-middle-panel' },
];
const updateScale = () => {
	const windowWidth = window.innerWidth;
	if (windowWidth < 1280) {
		// 小尺寸设备或平板模式
		currentScale.value = 0.75;
	} else if (windowWidth <= 1366) {
		// 常见低分辨率笔记本 (1366x768)
		currentScale.value = 0.85;
	} else if (windowWidth <= 1440) {
		// MacBook Air 等设备 (1440x900)
		currentScale.value = 0.9;
	} else if (windowWidth <= 1536) {
		// 1080P 笔记本在 125% 系统缩放时的逻辑宽度
		currentScale.value = 0.95;
	} else if (windowWidth <= 1600) {
		// 900P 高端笔记本 (1600x900)
		currentScale.value = 1.0;
	} else if (windowWidth <= 1920) {
		// 标准 FHD 设备 (1920x1080)
		currentScale.value = 1.0;
	} else if (windowWidth <= 2560) {
		currentScale.value = windowHeight <= 1440 ? 1.15 : 1.1;
	} else if (windowWidth <= 3440) {
		// UWQHD 超宽屏或 4K 笔记本 (带系统缩放)
		currentScale.value = 1.2;
	} else {
		// 4K+ 显示器
		currentScale.value = 1.3;
	}
};

onMounted(() => {
	updateScale();
	window.addEventListener('resize', updateScale);
});

onUnmounted(() => {
	window.removeEventListener('resize', updateScale);
});
</script>

<style scoped>
.main-container {
	top: -30px;
	position: relative;
	height: 100vh;
	overflow: hidden;
}

.panel-container {
	position: relative;
	height: calc(100% - 120px);
	display: grid;
	grid-template:
		'left-panel center-top right-panel' 30%
		'left-middle center-middle right-middle' 30%
		'left-low center-bottom right-low' 40%
		/ 1fr 2.5fr 1fr;
	gap: 25px;
	padding: 10px;
	transition: all 0.3s ease;
}

:deep(.left-panel) {
	grid-area: left-panel;
}
:deep(.left-middle-panel) {
	grid-area: left-middle;
}
:deep(.left-low-panel) {
	grid-area: left-low;
}
:deep(.right-panel) {
	grid-area: right-panel;
}
:deep(.right-middle-panel) {
	grid-area: right-middle;
}
:deep(.right-low-panel) {
	grid-area: right-low;
}
:deep(.center-bottom-panel) {
	grid-area: center-bottom;
}

@media (max-height: 920px) {
	.panel-container {
		grid-template-rows: 32% 32% 46%;
	}
}

@media (min-width: 1440px) and (max-height: 850px) {
	.panel-container {
		grid-template:
			'left-panel center-top right-panel' 35%
			'left-middle center-middle right-middle' 35%
			'left-low center-bottom right-low' 30%
			/ 1fr 2fr 1fr;
		gap: 20px;
		padding: 5px;
	}
}
</style>
