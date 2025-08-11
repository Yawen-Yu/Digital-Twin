<template>
	<div class="root-container">
		<BasePanel
			:class="[$attrs.class]"
			:style="{
				transform: `scale(${props.panelScale})`,
			}">
			<template #title>闸门调度</template>
			<template #Panelcontent>
				<div class="content-placeholder">
					<div
						v-for="(item, index) in infoItems"
						:key="index"
						class="info-item">
						<img
							:src="item.imagePath"
							class="info-image"
							:alt="`示意图-${item.text.substring(0, 4)}`" />
						<div class="info-text">
							{{ item.text.split(":")[0] }}<br />
							<span class="number-style" v-if="typeof item.value === 'number'">
								{{ item.value.toFixed(2)
								}}{{ item.text.includes("水位") ? "m" : "m³/s" }}
							</span>
						</div>
					</div>
				</div>
				<table class="data-table">
					<thead>
						<tr>
							<th>溢洪闸开启详情</th>
							<th v-for="index in 3" :key="index">
								<div class="th-content">
									<img :src="gateIcons[gateStatus[index - 1]]" class="gate-icon" />
									{{ index }}#
								</div>
							</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="(row, rowIndex) in tableData" :key="rowIndex">
							<td class="row-header">{{ row[0] }}</td>
							<td v-for="(cell, cellIndex) in row.slice(1)" :key="cellIndex">
								<div
									v-if="row[0] === '设置开度(m)'"
									class="editable-cell"
									contenteditable="true"
									@mousedown.stop="$event.target.innerText = ''"
									@keydown.enter="handleOpennessInput(cellIndex, $event)">
									{{ parseFloat(localOpenness[cellIndex]).toFixed(2) }}
								</div>
								<template v-else>{{ parseFloat(cell).toFixed(2) }}</template>
							</td>
						</tr>
					</tbody>
				</table>
			</template>
		</BasePanel>
		<BasePopup
			ref="popup"
			@keydown="handleGlobalKeydown"
			@confirm="handleConfirmEvent">
			<template #title>{{ popupTitle }}</template>
			<template #content>{{ popupContent }}</template>
		</BasePopup>
	</div>
</template>

<script setup>
import waterLevelImg from '@/assets/yu/water_level.png';
import overflowImg from '@/assets/yu/overflow.png';
import indicatorGreen from '@/assets/yu/indicator_green.svg';
import indicatorRed from '@/assets/yu/indicator_red.svg';
import BasePopup from "@/components/common/basePopup.vue";
import BasePanel from "@/components/common/basePanel.vue";
import { useWaterDamStore } from "@/store/waterDamStore";
import { gateEffects } from "@/services/dam/gateEffects";
import { gateInteraction } from "@/services/dam/gateInteraction";
import { wimControllers } from "@/services/wim/wimControllers";
import { ref, onMounted, onUnmounted, computed, inject } from "vue";

const App = inject("wdpApp");
const wimControl = wimControllers(App);
const popup = ref(null);
const popupTitle = ref("");
const popupContent = ref("");
const pendingAction = ref(null);
const animationFrameId = ref(null);
const localOpenness = ref([0, 0, 0]);
const damStore = useWaterDamStore();
const lastUpdateTime = ref(Date.now());
const gateEffectManager = gateEffects(App);

const { validateInput, simulateWaterLevel } = gateInteraction();

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

// 全局键盘事件处理
const handleGlobalKeydown = (event) => {
	if (event.key === "Enter") {
		event.preventDefault();
		handleConfirmEvent();
	} else if (event.key === "Escape") {
		event.preventDefault();
	}
};

const tableData = computed(() => {
	const dams = damStore.getAllDams;
	return [
		["设置开度(m)", ...dams.map((dam) => dam.targetOpenness)],
		[
			"开度(m)",
			...dams.map((dam) => dam.currentLocation[2] - dam.defaultHeight),
		],
		["流量(m³/s)", ...dams.map((dam) => dam.flowRate)],
	];
});

const gateStatus = computed(() => {
	return (
		tableData.value[1]
			?.slice(1)
			.map((value) => (parseFloat(value) > 0 ? "green" : "red")) || [
			"red",
			"red",
			"red",
		]
	);
});
const gateIcons = {
  green: indicatorGreen,
  red: indicatorRed
};
const infoItems = computed(() => [
	{
		imagePath: waterLevelImg,
		text: "实时水位",
		value: damStore.waterLevel,
	},
	{
		imagePath: overflowImg,
		text: "溢洪流量",
		value: damStore.totalOverflow,
	},
]);

// 输入处理
const handleOpennessInput = (cellIndex, event) => {
	event.preventDefault();
	event.stopPropagation();

	const inputText = event.target.innerText.trim();
	const validationError = validateInput(inputText, cellIndex);

	if (validationError) {
		popupTitle.value = "输入错误";
		popupContent.value = validationError;
		popup.value.show();
		event.target.innerText = localOpenness.value[cellIndex].toFixed(2);
		return;
	}

	const newValue = parseFloat(inputText);
	pendingAction.value = {
		cellIndex,
		newValue,
		oldValue: localOpenness.value[cellIndex],
	};

	popupTitle.value = "操作确认";
	popupContent.value = `闸门：${cellIndex + 1}# 设置开启值：${newValue.toFixed(
		2
	)}米，确认操作？`;
	popup.value.show();
};

// 事件处理函数
const handleConfirmEvent = () => {
	if (!pendingAction.value) return;
	const { cellIndex, newValue } = pendingAction.value;

	// 执行闸门控制
	wimControl.runAlgorithm(0, {
		dam_id: cellIndex + 1,
		heightChange: newValue,
	});

	// 更新本地开度值
	localOpenness.value[cellIndex] = newValue;

	// 计算流量值（开度值 * 100）
	const flowRate = newValue * 100;

	damStore.updateDamFlowRate(cellIndex + 1, flowRate);

	// 使用统一接口处理特效
	gateEffectManager.updateEffectFlow(cellIndex, flowRate);

	pendingAction.value = null;
};

onMounted(() => {
	// 设置初始值
	const dams = damStore.getAllDams;
	localOpenness.value = dams.map(
		(dam) => dam.currentLocation[2] - dam.defaultHeight
	);
	const updateLoop = () => {
		simulateWaterLevel(lastUpdateTime);
		animationFrameId.value = requestAnimationFrame(updateLoop);
	};
	animationFrameId.value = requestAnimationFrame(updateLoop);
});

onUnmounted(() => {
	if (animationFrameId.value) {
		cancelAnimationFrame(animationFrameId.value);
	}
});
</script>

<style scoped>
.root-container {
	display: contents;
}

.data-table {
	position: absolute;
	left: 10px;
	top: 95px;
	width: 95%;
	border-collapse: collapse;
	color: white;
	margin-top: 0;
	font-size: 14px;
	z-index: 1;
	will-change: transform;
	backface-visibility: hidden;
}

.data-table th,
.data-table td {
	padding: 10px 15px;
	text-align: center;
	transition: all 0.3s ease;
}

.data-table th {
	background: rgba(255, 255, 255, 0.1);
	backdrop-filter: blur(20px);
	position: sticky;
}

.row-header {
	background-color: rgba(255, 255, 255, 0.1);
	font-weight: bold;
}

.th-content {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
}

.gate-icon {
	width: 20px;
	height: 20px;
	object-fit: contain;
	filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.8));
	animation: breath 1.5s ease-in-out infinite;
	will-change: transform, filter;
	transition: transform 0.2s ease;
}

.gate-icon:hover {
	transform: scale(1.3);
	filter: drop-shadow(0 0 12px rgba(255, 255, 255, 0.8));
}

.editable-cell {
	cursor: text;
	min-width: 50px;
	outline: none;
	padding: 2px 5px;
	transition: background 0.2s;
	border-radius: 3px;
}

.editable-cell:hover {
	background: rgba(255, 255, 255, 0.2);
}

.editable-cell:focus {
	background: rgba(255, 255, 255, 0.3);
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
	transition: all 0.5s ease;
	font-size: 16px;
	will-change: transform, opacity;
}

.content-placeholder {
	position: relative;
	height: auto;
	bottom: 255px;
	left: 20px;
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 15px;
	z-index: 1;
}

.info-item {
	display: flex;
	align-items: center;
	height: 40px;
	will-change: transform;
}

.info-image {
	width: 40px;
	height: auto;
	margin-right: 10px;
	transition: transform 0.3s ease;
}

.info-image:hover {
	transform: scale(1.1);
}

.info-text {
	color: white;
	font-size: 14px;
	font-weight: bold;
}

@keyframes breath {
	0%,
	100% {
		opacity: 0.9;
	}
	50% {
		opacity: 1;
	}
}
</style>
