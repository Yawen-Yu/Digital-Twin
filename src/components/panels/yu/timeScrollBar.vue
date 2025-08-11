<template>
	<div class="scroll-container" v-show="uiState.isVisible">
		<!-- 背景层 -->
		<img :src="timeScroll" class="background-layer" />
		<div class="close-button-group" @click="handleCloseTimeline">
			<img :src="closeIcon" class="closeIcon" />
			<img :src="closeButton" class="closeButton" />
		</div>

		<!-- 播放控制区 -->
		<div class="control-group">
			<img :src="currentPlayIcon" class="play-icon" @click.stop="togglePlay" />

			<!-- 进度条容器 -->
			<div class="progress-container">
				<div class="scroll-bar" ref="trackElement" @click="handleTrackClick">
					<img :src="scrollBar" />
					<img
						:src="dragIcon"
						class="drag-handle"
						:class="{ dragging: playerState.isDragging }"
						:style="{ left: playerState.progressPercentage + '%' }"
						@mousedown="startDrag" />
					<img
						:src="progressBar"
						class="progress-fill"
						:style="{ width: playerState.progressPercentage + '%' }" />
					<!-- 时间标签 -->
					<div class="time-labels">
						<span class="left-text">{{ playerState.leftTime }}</span>
						<span class="right-text">{{ playerState.rightTime }}</span>
					</div>
				</div>
			</div>

			<!-- 速度控制组 -->
			<div class="speed-control-group" @click.stop="toggleUpper">
				<img
					:src="upperSelector"
					class="upper-selector"
					:style="{
						opacity: uiState.showUpperSelector ? 1 : 0,
						pointerEvents: uiState.showUpperSelector ? 'auto' : 'none',
					}" />
				<div class="speed-options" v-if="uiState.showUpperSelector">
					<div
						class="speed-option"
						v-for="speed in ['x10', 'x4', 'x1', 'x0.5']"
						:key="speed"
						@click.stop="selectSpeed(speed)">
						{{ speed }}
					</div>
				</div>
				<img :src="selector" class="speed-selector" />
				<span class="speed-selector-text">{{ playerState.selectedSpeed }}</span>
				<img :src="arrow" class="speed-arrow" />
			</div>

			<!-- 热力切换控制组 -->
			<div class="switch-button-container">
				<span class="switch-label">热力/水体</span>
				<div
					class="switch-button"
					:style="{ background: uiState.isSwitchActive ? '#3D71DE' : '#666' }"
					@click.stop="toggleSwitch">
					<img
						:src="dragIcon"
						class="switch-handle"
						:style="{
							transform: uiState.isSwitchActive
								? 'translate(100%, -50%)'
								: 'translate(-20%, -50%)',
						}" />
				</div>
			</div>

			<!-- 清除和设置图标 -->
			<img
				:src="uiState.isCleanActive ? cleanIconActive : cleanIcon"
				class="right-icon clean-icon"
				@click.stop="toggleClean" />
			<img
				:src="uiState.isSettingActive ? settingIconActive : settingIcon"
				class="right-icon set-icon"
				@click.stop="openSetDialog" />
		</div>
		<BaseSetDialog v-show="uiState.showSetDialog" @close="closeSetDialog" />
	</div>
</template>

<script setup>
import { ref, computed, onUnmounted, onMounted, reactive, inject, watch } from "vue";
import { weathers } from '@/utils/wdp/weathers';
import { wimControllers } from "@/services/wim/wimControllers";
import { useFloodStore } from "@/store/floodStore";
import { createLogger } from "@/services/log/logger";
import BaseSetDialog from "@/components/common/baseSetDialog.vue";
import timeScrollBackground from '@/assets/timeScrollBar/timeline-background.svg';
import timelineIcon from '@/assets/timeScrollBar/timeline-icon.svg';
import timelineButton from '@/assets/timeScrollBar/timeline-button.svg';
import timeProgressBg from '@/assets/timeScrollBar/progress-bar-bg.png';
import timeProgress from '@/assets/timeScrollBar/progress-bar.png';
import ovalDragHandle from '@/assets/timeScrollBar/oval-drag-handle.png';
import playButton from '@/assets/timeScrollBar/play-button.svg';
import pauseButton from '@/assets/timeScrollBar/pause-button.svg';
import panelButton from '@/assets/timeScrollBar/panel-button.png';
import arrowUp from '@/assets/timeScrollBar/up-arrow.svg';
import selectorBg from '@/assets/timeScrollBar/pull-up-box.png';
import cleanIcon from '@/assets/timeScrollBar/clear.svg';
import cleanActiveIcon from '@/assets/timeScrollBar/clear-active.svg';
import settingIcon from '@/assets/timeScrollBar/settings.svg';
import settingActiveIcon from '@/assets/timeScrollBar/settings-active.svg';

const logger = createLogger('TimeScrollBar');

const props = defineProps({
  timeScroll: {
    type: String,
    default: timeScrollBackground,
  },
  closeIcon: {
    type: String,
    default: timelineIcon,
  },
  closeButton: {
    type: String,
    default: timelineButton,
  },
  scrollBar: {
    type: String,
    default: timeProgressBg,
  },
  progressBar: {
    type: String,
    default: timeProgress,
  },
  dragIcon: {
    type: String,
    default: ovalDragHandle,
  },
  playIcon: {
    type: String,
    default: playButton,
  },
  pauseIcon: {
    type: String,
    default: pauseButton,
  },
  selector: {
    type: String,
    default: panelButton,
  },
  arrow: {
    type: String,
    default: arrowUp,
  },
  upperSelector: {
    type: String,
    default: selectorBg,
  },
  cleanIcon: {
    type: String,
    default: cleanIcon,
  },
  cleanIconActive: {
    type: String,
    default: cleanActiveIcon,
  },
  settingIcon: {
    type: String,
    default: settingIcon,
  },
  settingIconActive: {
    type: String,
    default: settingActiveIcon,
  },
});

const START_TIME = new Date("2025-05-03T14:52:00");
const END_TIME = new Date("2025-06-30T16:52:00");
const TOTAL_FRAMES = 20;
const ALGORITHM_ID = 2;
const ANIMATION_BASE_SPEED = 0.1;
const WATER_OFFSET = [0, 0, 20];
const DEFAULT_OFFSET = [0, 0, 0];

const App = inject("wdpApp");
const controller = wimControllers(App);
const floodStore = useFloodStore();

// 统一状态管理
const state = reactive({
  // UI状态
  ui: {
    isCleanActive: false,
	isSettingActive: false,
	showSetDialog: false,
	isSwitchActive: false,
	showUpperSelector: false,
	isVisible: true,
  },
  
  // 播放器状态
  player: {
    isPlaying: false,
	isDragging: false,
	selectedSpeed: "x1",
	currentFrame: 0,
	interval: null,
	progressPercentage: 0,
	leftTime: "",
	rightTime: "",
  },
  
  // 算法状态
  algorithm: {
    hasSetWaterOffset: false,
	shouldResetOffset: false,
  },
  
  // 天气状态
  weather: {
    isRaining: false,
  }
});

const uiState = state.ui;
const playerState = state.player;
const algorithmState = state.algorithm;
const trackElement = ref(null);

const handleCloseTimeline = () => {
	uiState.isVisible = false;
	playerState.isPlaying = false;
	if (playerState.interval) {
		clearInterval(playerState.interval);
		playerState.interval = null;
	}
};

// 计算当前材质
const currentMaterial = computed(() =>
	uiState.isSwitchActive
		? floodStore.algorithmInstance?.waterSurfaceMaterial
		: floodStore.algorithmInstance?.heatMapMaterial
);

// 计算属性
const currentPlayIcon = computed(() =>
	playerState.isPlaying ? props.pauseIcon : props.playIcon
);

const speedMultiplier = computed(() => ({
	"x10": 10,
	"x4": 4,
	"x2": 2,
	"x1": 1,
	"x0.5": 0.5 
}));

const formatDate = (date) => {
	const pad = (num) => num.toString().padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
		date.getDate()
	)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const initializeAlgorithm = async () => {
	try {
		const createParams = computed(() => ({
			algorithmConfig: floodStore.algorithmConfig,
			fileConfig: floodStore.fileConfig,
			dataConfig: floodStore.dataConfig,
			heatMapConfig: floodStore.heatMapConfig,
			colorCardConfig: floodStore.colorCardConfig,
			waterSurfaceConfig: floodStore.waterSurfaceConfig,
		}));
		const instance = await controller.createAlgorithm(
			ALGORITHM_ID,
			createParams
		);
		floodStore.algorithmInstance = instance.data;
	} catch (error) {
		logger.error("算法初始化失败:", error);
	}
};

// 检查是否在下雨，如果没在下雨则调用天气工具设置下雨
const setWeather = (weather) => {
	if (!state.weather.isRaining) {
		const weatherController = weathers(App);
		weatherController.setWeather("HeavyRain");
		state.weather.isRaining = true;
	} else {
		const weatherController = weathers(App);
		weatherController.setWeather(weather);
	}
};

const runFloodAlgorithm = (frame, material) => {
	try {
		const colorcard =
			material === floodStore.algorithmInstance.waterSurfaceMaterial
				? " "
				: floodStore.algorithmInstance.colorcard;

		floodStore.updateRuntimeConfig({
			minIndex: frame,
			maxIndex: frame,
		});
		controller.runAlgorithm(ALGORITHM_ID, {
			floodAlgorithm: floodStore.algorithmInstance.floodAlgorithm,
			colorcard: colorcard,
			heatMapMaterial: material,
			runtimeConfig: floodStore.runtimeConfig,
		});
		if (algorithmState.shouldResetOffset) {
			floodStore.updateRuntimeConfig({
				offset: DEFAULT_OFFSET,
			});
			algorithmState.shouldResetOffset = false;
		}
	} catch (error) {
		logger.error("算法执行失败:", error);
	}
};

const updateCurrentTime = () => {
	const totalDuration = END_TIME - START_TIME;
	const currentDuration = (playerState.progressPercentage / 100) * totalDuration;
	const currentDate = new Date(START_TIME.getTime() + currentDuration);
	playerState.leftTime = formatDate(currentDate);
};

const updateFrame = () => {
	const frameWidth = 100 / TOTAL_FRAMES;
	const newFrame = Math.min(
		TOTAL_FRAMES - 1,
		Math.floor(playerState.progressPercentage / frameWidth)
	);
	if (newFrame !== playerState.currentFrame) {
		playerState.currentFrame = newFrame;
		if (currentMaterial.value) {
			runFloodAlgorithm(playerState.currentFrame, currentMaterial.value);
		}
	}
};

const togglePlay = () => {
	playerState.isPlaying = !playerState.isPlaying;
	if (playerState.interval) clearInterval(playerState.interval);
	if (playerState.isPlaying) {
		setWeather("HeavyRain");
		playerState.interval = setInterval(() => {
			if (playerState.progressPercentage >= 100) {
				playerState.progressPercentage = 100;
				playerState.isPlaying = false;
				clearInterval(playerState.interval);
				updateCurrentTime();
				updateFrame();
				return;
			}
			playerState.progressPercentage = Math.min(
				100,
				playerState.progressPercentage +
					ANIMATION_BASE_SPEED * speedMultiplier.value[playerState.selectedSpeed]
			);
			updateCurrentTime();
			updateFrame();
		}, 100);
	}
};

const handleTrackClick = (e) => {
	if (e.target.classList.contains("drag-handle")) return;
	const trackRect = trackElement.value.getBoundingClientRect();
	const clickX = e.clientX - trackRect.left;
	playerState.progressPercentage = Math.max(
		0,
		Math.min(100, (clickX / trackRect.width) * 100)
	);
	setWeather("HeavyRain");
	updateCurrentTime();
	updateFrame();
};

const startDrag = (e) => {
	e.preventDefault();
	setWeather("HeavyRain");
	playerState.isDragging = true;
	playerState.isPlaying = true;

	const trackRect = trackElement.value.getBoundingClientRect();
	const startX = e.clientX;
	const startProgress = playerState.progressPercentage;

	// 处理拖拽移动
	const handleDrag = (moveEvent) => {
		if (!playerState.isDragging) return;

		// 计算偏移量（考虑页面滚动）
		const deltaX = moveEvent.clientX - startX;
		const newProgress = Math.max(
			0,
			Math.min(100, startProgress + (deltaX / trackRect.width) * 100)
		);
		playerState.progressPercentage = newProgress;
		updateCurrentTime();
	};

	// 停止拖拽
	const stopDrag = () => {
		playerState.isDragging = false;
		playerState.isPlaying = false;
		document.removeEventListener("mousemove", handleDrag);
		document.removeEventListener("mouseup", stopDrag);
		updateFrame();
	};

	// 添加全局事件监听
	document.addEventListener("mousemove", handleDrag);
	document.addEventListener("mouseup", stopDrag);
};

const toggleClean = async () => {
	setWeather("Sunny");
	playerState.isPlaying = false;
	if (playerState.interval) {
		clearInterval(playerState.interval);
		playerState.interval = null;
	}
	uiState.isCleanActive = true;
	const response = await controller.deleteAlgorithm(ALGORITHM_ID);
	playerState.progressPercentage = 0;
	if (response?.success) {
		floodStore.algorithmInstance = null;
		algorithmState.hasSetWaterOffset = false;
		algorithmState.shouldResetOffset = false;
		initializeAlgorithm();
	}
	setTimeout(() => {
		uiState.isCleanActive = false;
	}, 300);
};

const openSetDialog = () => {
	uiState.showSetDialog = !uiState.showSetDialog;
	uiState.isSettingActive = !uiState.isSettingActive;
};

const closeSetDialog = () => {
	uiState.showSetDialog = false;
	uiState.isSettingActive = false;
};

const selectSpeed = (speed) => {
	playerState.selectedSpeed = speed;
	uiState.showUpperSelector = false;
};

const toggleUpper = () => {
	uiState.showUpperSelector = !uiState.showUpperSelector;
};

const toggleSwitch = () => {
	uiState.isSwitchActive = !uiState.isSwitchActive;
	if (uiState.isSwitchActive) {
		if (!algorithmState.hasSetWaterOffset) {
			floodStore.updateRuntimeConfig({
				offset: WATER_OFFSET,
			});
			logger.debug("水体材质首次设置offset", floodStore.runtimeConfig);
			algorithmState.hasSetWaterOffset = true;
			algorithmState.shouldResetOffset = true;
		}
	} else {
		floodStore.updateRuntimeConfig({
			offset: DEFAULT_OFFSET,
		});
	}

	// 获取当前材质并运行算法
	if (currentMaterial.value) {
		runFloodAlgorithm(playerState.currentFrame, currentMaterial.value);
	}
};

// 生命周期钩子
onMounted(() => {
	initializeAlgorithm();
	playerState.rightTime = formatDate(END_TIME);
	updateCurrentTime();
});

onUnmounted(() => {
	if (playerState.interval) clearInterval(playerState.interval);
});

// 监听进度变化
watch(() => playerState.progressPercentage, () => {
    updateCurrentTime();
});
</script>

<style scoped>
.scroll-container {
	position: absolute;
	width: 720px;
	height: 52px;
	z-index: 1;
	left: 50%;
	bottom: 5vh;
	transform: translateX(-50%);
	user-select: none;
	pointer-events: auto;
}

.background-layer {
	position: absolute;
	width: 720px;
	height: 100%;
	left: 50%;
	transform: translateX(-50%);
	transform-origin: center;
	z-index: -1;
	top: 0;
}

.play-icon {
	position: absolute;
	width: 16px;
	height: 16px;
	left: 25px;
	top: 50%;
	z-index: 1;
	transform: translateY(-50%);
	pointer-events: auto;
	cursor: pointer;
}

.progress-container {
	position: absolute;
	width: 420px;
	height: 40px;
	left: 60px;
	top: 50%;
	transform: translateY(-50%);
	z-index: 2;
}

.scroll-bar {
	position: absolute;
	width: 420px;
	height: 10px;
	bottom: 10px;
	left: 10px;
	top: 40%;
	transform: translateY(-50%);
	cursor: pointer;
	pointer-events: auto;
}

.drag-handle {
	position: absolute;
	width: 16px;
	height: 16px;
	z-index: 2;
	top: 50%;
	transform: translate(-60%, -50%);
	pointer-events: auto;
	cursor: grab;
	transition: transform 0.1s ease;
}

.drag-handle:hover {
	transform: translate(-50%, -50%) scale(1.2);
}

.drag-handle.dragging {
	transform: translate(-50%, -50%) scale(1.2);
	filter: drop-shadow(0 0 4px rgba(255, 255, 255, 0.7));
}

.progress-fill {
	position: absolute;
	left: 0;
	top: 0;
	pointer-events: none;
	object-fit: cover;
	border-radius: 6px;
	height: 100%;
}

.left-text {
	position: absolute;
	left: 0;
	bottom: -20px;
	font-size: 12px;
	color: #ffffff;
	z-index: 2;
}

.right-text {
	position: absolute;
	right: 0;
	bottom: -20px;
	font-size: 12px;
	color: #ffffff;
	z-index: 2;
}

.close-button-group {
	position: absolute;
	right: 0px;
	top: -30%;
	transform: translateY(-50%);
	display: flex;
	justify-content: center;
	align-items: center;
	width: 28px;
	height: 28px;
	z-index: 2;
	cursor: pointer;
	background: rgba(255, 255, 255, 0);
	transition: background 0.3s ease, transform 0.3s ease, opacity 0.3s ease;
	border-radius: 50%;
}

.close-button-group:hover {
	background: rgba(255, 255, 255, 0.1);
	transform: translateY(-50%) scale(1.02);
}

.close-button-group:active {
	background: rgba(255, 255, 255, 0.2);
	transform: translateY(-50%) scale(0.98);
}

.closeButton {
	width: 24px;
	height: 24px;
	transition: opacity 0.3s, transform 0.2s ease;
}

.closeIcon {
	position: absolute;
	width: 12px;
	height: 12px;
	z-index: 1;
	transition: opacity 0.3s, transform 0.2s ease;
}

.close-button-group:hover .closeButton,
.close-button-group:hover .closeIcon {
	transform: scale(1.02);
}

.close-button-group:active .closeButton,
.close-button-group:active .closeIcon {
	transform: scale(0.98);
}

.speed-control-group {
	position: absolute;
	right: 150px;
	top: 50%;
	transform: translateY(-50%);
	width: 60px;
	height: 40px;
	z-index: 3;
	pointer-events: auto;
}

.speed-selector {
	position: absolute;
	width: 48px;
	height: 32px;
	top: 50%;
	transform: translateY(-50%);
	z-index: 4;
	pointer-events: auto;
	border-radius: 4px;
	background: rgba(10, 22, 49, 0.4);
	box-sizing: border-box;
}

.speed-options {
	position: absolute;
	top: -140px;
	width: 48px;
	height: 136px;
	display: flex;
	flex-direction: column;
	justify-content: space-around;
}

.speed-option {
	color: #fff;
	text-align: center;
	font-size: 14px;
	cursor: pointer;
	padding: 4px 0;
	transition: background-color 0.2s;
}

.speed-option:hover {
	background-color: #3a6fde;
	border-radius: 6px;
}

.speed-selector-text {
	position: absolute;
	top: 50%;
	left: 35%;
	width: auto;
	transform: translate(-50%, -50%);
	font-size: 14px;
	color: #ffffff;
	z-index: 4;
	pointer-events: auto;
}

.speed-arrow {
	position: absolute;
	top: 50%;
	right: 15px;
	width: 10px;
	height: auto;
	transform: translateY(-50%);
	z-index: 4;
	pointer-events: auto;
}

.upper-selector {
	position: absolute;
	top: -74px;
	width: 48px;
	height: 136px;
	transform: translateY(-50%);
	pointer-events: auto;
	transition: opacity 0.3s ease;
}

.switch-button-container {
	position: absolute;
	right: 80px;
	top: 45%;
	transform: translateY(-50%);
	width: 60px;
	height: 30px;
	z-index: 3;
	pointer-events: auto;
}

.switch-label {
	font-size: 12px;
	color: #ffffff;
	white-space: nowrap;
	position: relative;
	left: -10px;
}

.switch-button {
	position: absolute;
	margin-top: 3px;
	background: #3d71de;
	border-radius: 95px;
	box-sizing: border-box;
	border: 2px solid rgba(217, 217, 217, 0.3);
	width: 32px;
	height: 16px;
	z-index: 3;
	pointer-events: auto;
}

.switch-handle {
	position: absolute;
	top: 50%;
	transform: translate(100%, -50%);
	width: 16px;
	height: 16px;
	z-index: 4;
	pointer-events: auto;
	transition: right 0.1s ease;
}

.right-icon {
	position: absolute;
	width: 32px;
	height: 32px;
	top: 50%;
	transform: translateY(-50%);
	z-index: 4;
	pointer-events: auto;
	cursor: pointer;
}

.clean-icon {
	right: 50px;
}

.set-icon {
	width: 32px;
	height: 32px;
	right: 10px;
}
</style>
