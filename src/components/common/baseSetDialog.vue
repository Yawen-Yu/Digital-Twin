<template>
	<div class="popup-container" v-show="internalShowPanel" ref="containerRef">
		<img :src="background" class="background-popup" />
		<div class="popup-title">参数设置</div>
		<img
			:src="
				buttonState.hover || buttonState.active ? selectedCloseIcon : closeIcon
			"
			class="close-btn"
			@click="handleClose" />

		<div class="content-container">
			<div class="set-container">
				<div class="setting-group">
					<div class="setting-label">
						<span>最大值</span>
						<span @click="autoFill('max')">自动</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="maxValue"
						placeholder="请输入值" />
				</div>
				<div class="setting-group">
					<div class="setting-label">
						<span>最小值</span>
						<span @click="autoFill('min')">自动</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="minValue"
						placeholder="请输入值" />
				</div>
			</div>

			<div class="set-container">
				<div class="setting-group">
					<div class="setting-label">色卡选择</div>
					<div class="color-selector">
						<div
							v-for="(scheme, index) in colorSchemes"
							:key="index"
							class="color-option"
							:class="{ selected: selectedColorScheme === scheme.value }"
							:style="{ background: generateGradient(scheme.colors) }"
							@click="selectedColorScheme = scheme.value"></div>
					</div>
				</div>
			</div>

			<div class="set-container">
				<div class="setting-group">
					<div class="setting-label">
						<span>水位(24-41)</span>
						<span @click="changeWaterLevel">应用</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="waterLevel"
						placeholder="可输入值(24-41)" />
				</div>
				<div class="setting-group">
					<div class="setting-label">
						<span>模糊系数</span>
						<span @click="autoFill('blur')">自动</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="blurSet"
						placeholder="请输入值" />
				</div>
			</div>

			<div class="set-container">
				<div class="setting-group">
					<div class="setting-label">
						<span>网格偏移</span>
						<span @click="resetGridParams">重置以上</span>
					</div>
					<div class="xyz-container">
						<div class="xyz-item">
							<div class="xyz-label">X偏移</div>
							<input
								type="text"
								class="setting-input"
								v-model="gridParams.offset.x"
								@focus="handleInputFocus"
								placeholder="0.00" />
						</div>
						<div class="xyz-item">
							<div class="xyz-label">Y偏移</div>
							<input
								type="text"
								class="setting-input"
								v-model="gridParams.offset.y"
								@focus="handleInputFocus"
								placeholder="0.00" />
						</div>
						<div class="xyz-item">
							<div class="xyz-label">Z偏移</div>
							<input
								type="text"
								class="setting-input"
								v-model="gridParams.offset.z"
								@focus="handleInputFocus"
								placeholder="0.00" />
						</div>
					</div>
					<div class="xyz-container">
						<div class="xyz-item">
							<div class="xyz-label">X缩放</div>
							<input
								type="text"
								class="setting-input"
								v-model="gridParams.scale.x"
								@focus="handleInputFocus"
								placeholder="0.00" />
						</div>
						<div class="xyz-item">
							<div class="xyz-label">Y缩放</div>
							<input
								type="text"
								class="setting-input"
								v-model="gridParams.scale.y"
								@focus="handleInputFocus"
								placeholder="0.00" />
						</div>
						<div class="xyz-item">
							<div class="xyz-label">旋转角度</div>
							<input
								type="text"
								class="setting-input"
								v-model="gridParams.rotation"
								@focus="handleInputFocus"
								placeholder="0.00" />
						</div>
					</div>
				</div>
			</div>

			<div class="button-group">
				<img :src="confirmBtn" class="confirm-btn" @click="handleConfirm" />
				<img :src="cancelBtn" class="cancel-btn" @click="handleCancel" />
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, onMounted, inject, watch } from "vue";
import { useHeatMapManager } from "@/utils/wim/heatMap";
import { useColorCardManager } from "@/utils/wim/colorCard";
import { useWaterDamStore } from "@/store/waterDamStore";
import { useAnimationService } from "@/utils/wim/waterDam";
import { wimControllers } from "@/services/wim/wimControllers";
import { useFloodStore } from "@/store/floodStore";
import { createLogger } from "@/services/log/logger.js";
import dialogBackground from '@/assets/common/popup_background.png';
import closeDefaultIcon from '@/assets/common/close-default.png';
import closeSelectedIcon from '@/assets/common/close-selected.png';
import cancelIcon from '@/assets/common/cancel.png';
import confirmIcon from '@/assets/common/confirm.png';

const logger = createLogger('BaseSetDialog');

const emit = defineEmits(["close"]);
const App = inject("wdpApp");
const selectedColorScheme = ref("rainbow");
const maxValue = ref("10");
const minValue = ref("0.1");
const blurSet = ref("0.004");
const internalShowPanel = ref(true);
const containerRef = ref(null);
const waterLevel = ref("");
const damStore = useWaterDamStore();
const damControl = useAnimationService(App);
const floodStore = useFloodStore();
const colorCardControl = useColorCardManager(App);
const heatMapControl = useHeatMapManager(App);
const controller = wimControllers(App);

watch(
	() => damStore.waterLevel,
	(newVal) => {
		waterLevel.value = parseFloat(newVal).toFixed(2);
	}
);

const buttonState = ref({
	hover: false,
	active: false,
});

const props = defineProps({
	background: {
		type: String,
		default: dialogBackground,
	},
	closeIcon: {
		type: String,
		default: closeDefaultIcon,
	},
	selectedCloseIcon: {
		type: String,
		default: closeSelectedIcon,
	},
	cancelBtn: {
		type: String,
		default: cancelIcon,
	},
	confirmBtn: {
		type: String,
		default: confirmIcon,
	},
});

const changeWaterLevel = async () => {
	// 转换输入值为浮点数
	const inputValue = parseFloat(waterLevel.value);

	// 检查输入是否有效
	if (isNaN(inputValue)) {
		logger.error("请输入有效的数字");
		return;
	}

	// 检查水位范围 (24 - 41)
	if (inputValue < 24 || inputValue > 41) {
		logger.error("水位值必须在24到41之间");
		return;
	}

	// 获取当前实际水位值
	const currentActualWaterLevel = damStore.waterLevel;

	// 计算偏移量 (44米为场景基准)
	const oldHeight = currentActualWaterLevel + 15.54;
	const newHeight = inputValue + 15.54;
	const heightChange = newHeight - oldHeight;

	// 调用水位移动函数
	await damControl.moveWaterLevel(oldHeight, newHeight);

	// 更新store中的水位值（存储实际水位值）
	await damStore.updateWaterLevel(heightChange);
	logger.debug(`水位已更新为: ${inputValue} (实际偏移量: ${newHeight})`);
};

const updateFloodAlgorithm = () => {
	const { colorcard, heatMapMaterial, floodAlgorithm } =
		floodStore.algorithmInstance;
	try {
		const runtimeConfig = floodStore.runtimeConfig;
		controller.runAlgorithm(2, {
			floodAlgorithm,
			colorcard,
			heatMapMaterial,
			runtimeConfig,
		});
	} catch (error) {
		logger.error("算法执行失败:", error);
	}
};

const handleConfirm = async () => {
	controller.deleteAlgorithm(2);
	floodStore.updateRuntimeConfig({
		offset: [
			parseFloat(gridParams.value.offset.x) || 0,
			parseFloat(gridParams.value.offset.y) || 0,
			parseFloat(gridParams.value.offset.z) || 0,
		],
		scale: [
			parseFloat(gridParams.value.scale.x) || 0,
			parseFloat(gridParams.value.scale.y) || 0,
		],
		rotation: parseFloat(gridParams.value.rotation) || 0,
	});

	floodStore.updateHeatMapConfig({
		dataMax: maxValue,
		dataMin: minValue,
		matBlur: blurSet,
	});

	// 场景内热力材质同步更新
	await heatMapControl.update(floodStore.heatMapConfig);
	const scheme = colorSchemes.value.find(
		(s) => s.value === selectedColorScheme.value
	);
	if (scheme) {
		const sortedAnchors = [...scheme.colors].sort(
			(a, b) => a.position - b.position
		);
		const leftColor = sortedAnchors[0].color;
		const rightColor = sortedAnchors[sortedAnchors.length - 1].color;
		floodStore.updateColorCardConfig({
			color: [leftColor, rightColor],
			anchor: sortedAnchors,
		});
		await colorCardControl.update(floodStore.colorCardConfig);
	}
	updateFloodAlgorithm();
};

const handleCancel = () => {
	handleClose();
};

const autoFill = (type) => {
	switch (type) {
		case "max":
			maxValue.value = "10.00";
			break;
		case "min":
			minValue.value = "0.10";
			break;
		case "blur":
			blurSet.value = "0.004";
			break;
	}
};

const resetGridParams = () => {
	gridParams.value = {
		offset: { x: "0.00", y: "0.00", z: "0.00" },
		scale: { x: "0.00", y: "0.00" },
		rotation: "0.00",
	};
};

const handleInputFocus = (event) => {
	event.target.select();
};

onMounted(() => {
	if (containerRef.value) {
		containerRef.value.style.zIndex = getHighestZIndex() + 1;
	}
});

const getHighestZIndex = () => {
	return Math.max(
		...Array.from(document.querySelectorAll("body *"))
			.map((el) => parseFloat(window.getComputedStyle(el).zIndex))
			.filter((zIndex) => !isNaN(zIndex)),
		1000
	);
};

const handleClose = () => {
	internalShowPanel.value = false;
	emit("close");
};

const gridParams = ref({
	offset: { x: "0.00", y: "0.00", z: "0.00" },
	scale: { x: "0.00", y: "0.00" },
	rotation: "0.00",
});

const colorSchemes = ref([
	{
		value: "rainbow",
		colors: [
			{ name: "point1", position: 0.0, weight: 0.5, color: [255, 0, 0] },
			{ name: "point2", position: 0.167, weight: 0.5, color: [255, 153, 0] },
			{ name: "point3", position: 0.333, weight: 0.5, color: [255, 255, 0] },
			{ name: "point4", position: 0.5, weight: 0.5, color: [0, 255, 0] },
			{ name: "point5", position: 0.667, weight: 0.5, color: [0, 255, 255] },
			{ name: "point6", position: 0.833, weight: 0.5, color: [0, 0, 255] },
			{ name: "point7", position: 1.0, weight: 0.5, color: [153, 0, 255] },
		],
	},
	{
		value: "warm",
		colors: [
			{ name: "test1", position: 0.167, weight: 0.5, color: [16, 255, 187] },
			{ name: "test2", position: 0.33, weight: 0.5, color: [82, 251, 29] },
			{ name: "test3", position: 0.5, weight: 0.5, color: [243, 251, 9] },
			{ name: "test4", position: 0.67, weight: 0.5, color: [255, 215, 13] },
			{ name: "test5", position: 0.83, weight: 0.5, color: [255, 113, 32] },
		],
	},
	{
		value: "cool",
		colors: [
			{ name: "point1", position: 0.0, weight: 0.5, color: [161, 196, 253] },
			{ name: "point2", position: 1.0, weight: 0.5, color: [194, 233, 251] },
		],
	},
]);

// 添加渐变生成函数
const generateGradient = (colors) => {
	const sortedColors = [...colors].sort((a, b) => a.position - b.position);
	const gradientStops = sortedColors.map((c) => {
		const [r, g, b] = c.color;
		return `rgb(${r},${g},${b}) ${c.position * 100}%`;
	});
	return `linear-gradient(90deg, ${gradientStops.join(", ")})`;
};
</script>

<style scoped>
.popup-container {
	position: absolute;
	top: calc(-40vh);
	left: 50%;
	transform: translate(-50%, -50%);
	width: 288px;
	height: 400px;
	max-width: 90vw;
	max-height: 90vh;
	z-index: 1000;
	user-select: none;
}

.background-popup {
	position: absolute;
	width: 100%;
	height: 100%;
	z-index: -1;
}

.popup-title {
	position: absolute;
	top: 10px;
	left: 20px;
	z-index: 10;
	color: #4fc3f7;
	font-size: 16px;
	font-weight: bold;
	text-shadow: 0 0 5px #00bcd4, 0 0 10px rgba(0, 188, 212, 0.5);
	font-family: "Arial", sans-serif;
	pointer-events: none;
}

.close-btn {
	position: absolute;
	top: 6px;
	right: 5px;
	z-index: 20;
	cursor: pointer;
	width: 30px;
	height: 30px;
	padding: 6px;
	box-sizing: border-box;
	transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.close-btn:hover {
	filter: brightness(1.2);
	transform: scale(1.05);
}

.close-btn:active {
	transform: scale(0.95) translateY(1px);
	filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.8));
}

.button-group {
	position: absolute;
	bottom: -5px;
	left: 50%;
	transform: translateX(-50%);
	width: auto;
	display: flex;
	gap: 60px;
	z-index: 20;
	align-items: center;
	padding: 0 20px;
}

.cancel-btn,
.confirm-btn {
	width: 80px;
	height: auto;
	cursor: pointer;
	flex-shrink: 0;
	transition: all 0.2s ease;
	user-select: none;
}

.cancel-btn:hover,
.confirm-btn:hover {
	filter: brightness(1.3);
	transform: scale(1.05);
}

.cancel-btn:active,
.confirm-btn:active {
	transform: scale(0.98);
	filter: brightness(0.95);
}

.content-container {
	position: absolute;
	top: 40px;
	left: 20px;
	right: 20px;
	bottom: 20px;
	z-index: 5;
}

.set-container {
	display: flex;
	gap: 20px;
}

.setting-group {
	flex: 1;
	margin-bottom: 5px;
}

.setting-label {
	font-family: Alibaba PuHuiTi 2;
	font-size: 12px;
	font-weight: normal;
	line-height: 20px;
	display: flex;
	justify-content: space-between;
	letter-spacing: normal;
	color: #a9bceb;
	font-weight: bold;
}

.setting-label span:last-child {
	text-decoration: underline;
}

.setting-input {
	width: 100%;
	height: 30px;
	padding: 8px;
	background: rgba(10, 22, 49, 0.4);
	box-sizing: border-box;
	border: 1px solid rgba(216, 225, 255, 0.4);
	color: white;
	border-radius: 4px;
	z-index: 10;
}

.setting-input:focus {
	outline: none;
	border-color: rgba(216, 225, 255, 0.8);
	box-shadow: 0 0 5px rgba(216, 225, 255, 0.3);
}

.xyz-container {
	display: flex;
	gap: 10px;
	margin-top: 3px;
}

.xyz-item {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.xyz-label {
	font-size: 12px;
	color: #a9bceb;
	margin-bottom: 5px;
}

.color-selector {
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
	margin-bottom: 3px;
}

.color-option {
	flex: 1;
	min-width: 60px;
	height: 30px;
	border-radius: 4px;
	cursor: pointer;
	transition: all 0.2s ease;
	position: relative;
	overflow: hidden;
	border: 2px solid transparent;
}

.color-option.selected {
	border-color: #4fc3f7;
	box-shadow: 0 0 5px rgba(79, 195, 247, 0.8);
}

.color-label {
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	background: rgba(0, 0, 0, 0.6);
	color: white;
	font-size: 10px;
	text-align: center;
	padding: 2px;
}
</style>
