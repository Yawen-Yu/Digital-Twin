<template>
	<div>
		<div id="header-bg">
			<HeaderMenu />
		</div>
		<div class="test-buttons">
			<div class="button-column">
				<!-- <button @click="createModel">创建模型</button>
				<button @click="focusModel">聚焦模型</button>
				<button @click="setModelVisibility">模型显隐</button>
				<button @click="setModelRotation">模型旋转</button>
				<button @click="setModelLocation">模型移动</button>
				<button @click="performModelSection">开启剖切</button>
				<button @click="removeModelSection">关闭剖切</button>
				<button @click="resetModelSection">重置剖切</button>
				<button @click="toggleDisassembly">切换拆楼</button> -->
			</div>
			<div class="button-column">
				<!-- <button @click="highlightNode">高亮构件</button>
				<button @click="getNodeTree">获取构件树</button>
				<button @click="searchNodeTree">搜索构件</button> -->
			</div>
		</div>
	</div>
</template>

<script setup>
import HeaderMenu from '@/components/menu/headerMenu.vue';
import { wimControllers } from '@/services/wim/wimControllers';
import { modelManager } from '@/utils/bim/bimModel.js';
import { nodeManager } from '@/utils/bim/bimNode.js';
import { createEffectManager } from '@/utils/wdp/effects.js';
import { cameraManager } from '@/utils/wdp/camera';
import { ref, inject } from 'vue';

const App = inject('wdpApp');
const nodeStatus = ref(false);
const model_manager = modelManager(App);
const effectManager = createEffectManager(App);
const cameraControl = cameraManager(App);
const currentModelId = ref('modelId');
const nodeId = ref('136');

const createModel = async () => {
	const options = {
		location: [114.02568590841976, 22.47701658410997, 30.1720055736107],
		assetId: 'test_assestId',
		assetName: 'test_assestName',
		seedId: 'f43b26d6290d43d0377660f4ba1e1051',
		entityName: 'modelName',
		customId: currentModelId.value,
		customData: {
			data: 'modelCustomData',
		},
		tempLoad: true,
		castShadow: true,
	};
	const bimModel = model_manager.createBIModel(options);
	const nodeManagerInstance = nodeManager(bimModel);
	window.nodeManager = nodeManagerInstance;
	await model_manager.addModel(bimModel, options.customId);
};

const toggleDisassembly = async () => {
	await model_manager.toggleBuildingDisassembly(currentModelId.value);
};

const focusModel = async () => {
	await model_manager.focusModel(currentModelId.value);
};

const setModelVisibility = async () => {
	await model_manager.setModelVisibility(currentModelId.value);
};

const setModelRotation = async () => {
	const rotation = {
		pitch: -35,
		yaw: 0,
		roll: 0,
	};
	await model_manager.setModelRotation(currentModelId.value, rotation);
};

const setModelLocation = async () => {
	const location = [114.02568590841976, 22.47701658410997, 20.1720055736107];
	await model_manager.setModelLocation(currentModelId.value, location);
};

const performModelSection = async () => {
	const options = {
		coordZRef: 'ground',
		strokeColor: '00B3E5',
		strokeWeight: 2,
		invert: false,
		showlocation: true,
		transform: {
			location: [],
			rotator: {
				pitch: 0,
				yaw: 0,
				roll: 0,
			},
			size: [150, 150, 150],
		},
	};
	await model_manager.performModelSection(currentModelId.value, options);
};

const resetModelSection = async () => {
	await model_manager.resetModelSection(currentModelId.value);
};

const removeModelSection = async () => {
	await model_manager.endModelSection(currentModelId.value);
};

const highlightNode = async () => {
	nodeStatus.value = !nodeStatus.value;
	await window.nodeManager.highlightNode(nodeId.value, nodeStatus.value);
};

const getNodeTree = async () => {
	await window.nodeManager.getNodeTree('251');
};

const searchNodeTree = async () => {
	await window.nodeManager.searchNodeTree('242');
};
</script>

<style scoped>
.test-buttons {
	display: flex;
	gap: 20px;
	margin-top: 100px;
	z-index: 1;
}

.button-column {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.test-buttons button {
	padding: 5px 10px;
	background: #333;
	color: white;
	border: 1px solid #555;
	border-radius: 4px;
	cursor: pointer;
	z-index: 1;
}

.left-panel {
	left: 300px;
	right: 0;
	top: 38vh;
}

.left-middle-panel {
	left: 10px;
	right: 0;
	top: 38vh;
}

.right-panel {
	left: 1600px;
	top: 8vh;
}

.right-middle-panel {
	left: 1600px;
	top: 38vh;
}

.right-low-panel {
	left: 1600px;
	top: 68vh;
}
</style>
