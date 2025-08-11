<template>
	<div class="main-container">
		<div id="header-bg">
			<HeaderMenu />
		</div>
		<!-- 统一的面板容器 -->
		<div class="panel-container">
			<template v-for="(panel, index) in activePanels" :key="`panel-${index}`">
				<component
					:is="panel.component"
					:class="panel.positionClass"
					:panel-scale="currentScale"
					v-show="panel.visible" />
			</template>
		</div>
		<BottomMenu @panel-visibility-changed="handlePanelChange" />
	</div>
</template>

<script setup>
import { ref, shallowRef, computed, onMounted, onUnmounted } from 'vue';
import HeaderMenu from '@/components/menu/headerMenu.vue';
import BottomMenu from '@/components/menu/bottomMenu.vue';
import TimeScrollBar from '@/components/panels/yu/timeScrollBar.vue';
import RiverWarning from '@/components/panels/yu/riverWarning.vue';
import RainPredict from '@/components/panels/yu/rainPredict.vue';
import RiverDown from '@/components/panels/yu/riverDown.vue';
import DamSimulate from '@/components/panels/yu/damSimulate.vue';
import DamSimulateFigures from '@/components/panels/yu/damSimulateFigures.vue';
import EmergencySolutions from '@/components/panels/yu/emergencySolutions.vue';

const panelsConfig = ref({
	'dam-panels-group': [
		{
			visible: false,
			component: shallowRef(RainPredict),
			positionClass: 'left-panel',
		},
		{
			visible: false,
			component: shallowRef(RiverDown),
			positionClass: 'left-middle-panel',
		},
	],
	'solution-panels-group': [
		{
			visible: false,
			component: shallowRef(EmergencySolutions),
			positionClass: 'left-panel',
		},
	],
	'warning-panels-group': [
		{
			visible: false,
			component: shallowRef(RiverWarning),
			positionClass: 'left-panel',
		},
	],
	'simulate-panels-group': [
		{
			visible: false,
			component: shallowRef(DamSimulateFigures),
			positionClass: 'left-panel',
		},
		{
			visible: false,
			component: shallowRef(DamSimulate),
			positionClass: 'left-middle-panel',
		},
		{
			visible: false,
			component: shallowRef(TimeScrollBar),
			positionClass: 'center-bottom-panel',
		},
	],
});

const activePanel = ref(null);
const currentScale = ref(1.1);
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

const activePanels = computed(() => {
	if (!activePanel.value) return [];
	return panelsConfig.value[activePanel.value].filter((panel) => panel.visible);
});

const handlePanelChange = (event) => {
	const panelGroup = panelsConfig.value[event.panel];
	if (panelGroup) {
		panelGroup.forEach((panel) => {
			panel.visible = event.visible;
		});
		activePanel.value = event.visible ? event.panel : null;
	}
};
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
		'left-low center-bottom right-low' 50%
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
