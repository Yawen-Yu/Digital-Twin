<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>动态水体</template>
		<template #Panelcontent>
			<div class="set-container">
				<div class="setting-group">
					<div class="setting-label">
						<span>水位变化(米)</span>
						<span @click="raiseWater()">应用</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="waterHeight"
						@focus="handleInputFocus"
						@mousedown.stop
						placeholder="请输入值" />
				</div>

				<div class="setting-group">
					<div class="setting-label">
						<span>流动速度(0-1)</span>
						<span @click="updateWaterMaterial()">应用</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="flowSpeed"
						@focus="handleInputFocus"
						@mousedown.stop
						placeholder="请输入值" />
				</div>

				<div class="setting-group">
					<div class="setting-label">
						<span>水流方向(0-360)</span>
						<span @click="updateWaterMaterial()">应用</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="waterDirection"
						@focus="handleInputFocus"
						@mousedown.stop
						placeholder="请输入值" />
				</div>

				<div class="setting-group">
					<div class="setting-label">
						<span>波纹缩放(0-100)</span>
						<span @click="updateWaterMaterial()">应用</span>
					</div>
					<input
						type="text"
						class="setting-input"
						v-model="rippleScale"
						@focus="handleInputFocus"
						@mousedown.stop
						placeholder="请输入值" />
				</div>
			</div>
			<div class="mask-background">
				<div class="left-title">水体数据</div>
				<div class="left-right-status" :class="{ uploaded: uploadStatus }">
					{{ uploadStatus ? "已上传" : "未上传" }}
				</div>
				<div
					class="right-status"
					:class="{
						'uploaded-csv': uploadCsvStatus === 'uploaded',
						'embedded-csv': uploadCsvStatus === 'embedded',
					}">
					{{
						uploadCsvStatus === "uploaded"
							? "已上传"
							: uploadCsvStatus === "embedded"
							? "已嵌入"
							: "未上传"
					}}
				</div>
				<button class="generate-btn" @click="handleGenerateWater">
					生成水体
				</button>
				<button class="delete-btn" @click="handleDeleteWater">删除水体</button>
				<button class="generate-btn-csv" @click="handleLoadSection">
					嵌入断面
				</button>
				<button class="drive-btn-csv" @click="handleDriveSection">
					驱动断面
				</button>

				<div class="left-box" style="left: 10px">
					<input
						type="file"
						id="folder"
						style="display: none"
						@change="handleFolderUpload"
						webkitdirectory />
					<div class="upload-folder" @click="triggerFolderFileInput">
						上传数据文件夹
					</div>
				</div>

				<div class="right-box" style="right: 10px">
					<input
						type="file"
						id="csv"
						style="display: none"
						@change="handleCsvFileUpload" />
					<div class="upload-file" @click="triggerCsvFileInput">
						上传断面文件
					</div>
				</div>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import BasePanel from "@/components/common/basePanel.vue";
import { ref, onMounted, onBeforeUnmount, watch, inject } from "vue";
import { useSceneManager } from "@/utils/wdp/scene";
import { useDynamicWater } from "@/utils/wim/dynamicWater.js";
import { createLogger } from '@/services/log/logger.js';

// 创建日志记录器实例
const logger = createLogger('动态水体');

// const WATER_DATA_PATH = `${window.location.origin}/dynamic_water/`
// const SECTION_DATA_PATH =`${window.location.origin}/dynamic_water/sectionDrive.csv`
const WATER_DATA_PATH = `D:/51-world-demo/public/dynamic_water/`
const SECTION_DATA_PATH =`D:/51-world-demo/public/dynamic_water/sectionDrive.csv`
const App = inject("wdpApp");
const dynamicWaterControl = useDynamicWater(App);
const sceneControl = useSceneManager(App);
const handleInputFocus = (event) => {
	event.target.select();
};

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

const handleClickOutside = (event) => {
	const inputs = document.querySelectorAll(".setting-input");
	inputs.forEach((input) => {
		if (!input.contains(event.target)) {
			input.blur();
		}
	});
};

const triggerFileInput = (elementId) => {
	try {
		const inputElement = document.getElementById(elementId);
		if (!inputElement) {
			logger.error(`找不到ID为${elementId}的元素`);
			return false;
		}
		inputElement.click();
		return true;
	} catch (error) {
		logger.error(`触发${elementId}文件输入时出错:`, error);
		return false;
	}
};

const triggerFolderFileInput = () => triggerFileInput("folder");
const triggerCsvFileInput = () => triggerFileInput("csv");
const uploadStatus = ref(false);
const uploadedData = ref(null);
const uploadedCsvData = ref(null);
const uploadCsvStatus = ref("");
const riverSections = ref([]);

const handleFolderUpload = (event) => {
	uploadedData.value = `${WATER_DATA_PATH}`;
	uploadStatus.value = true;
	logger.debug("已读取动态水体矢量数据", uploadedData.value);
};

const handleCsvFileUpload = async (event) => {
	const file = event.target.files[0];
	try {
		// 1. 使用FileReader读取文件内容
		const content = await readFileAsText(file);

		// 2. 解析CSV数据
		const parsedData = parseCsv(content);
		logger.debug("需要转换的CSV数据:", parsedData);
		
		// 3. 转换为需要的断面格式
		riverSections.value = convertToSections(parsedData);

		// 4. 存储解析后的数据
		uploadedCsvData.value = SECTION_DATA_PATH;
		uploadCsvStatus.value = "uploaded";
		event.target.value = null;
		logger.debug("转换后的断面数据:", riverSections.value);
	} catch (error) {
		logger.error("文件读取失败:", error);
		uploadCsvStatus.value = "error";
	}
};

const convertToSections = (parsedData) => {
	const dataRows = parsedData.slice(1);
	return dataRows.map((row) => {
		return {
			index: row[0],
			destHeight: row[3],
			duration: "10",
		};
	});
};

// 封装文件读取为Promise
const readFileAsText = (file) =>
	new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = (e) => resolve(e.target.result);
		reader.onerror = (e) => reject(reader.error);
		reader.readAsText(file);
	});

// 简单CSV解析函数
const parseCsv = (csvText) => {
	const rows = csvText.trim().split(/\r?\n/);
	return rows.map((row) => row.split(/,/));
};

onMounted(() => {
	document.addEventListener("click", handleClickOutside);
	const savedEid = localStorage.getItem('dynamicWaterEid');
	if (savedEid) {
	  	eid.value = savedEid;
		logger.debug("从 localStorage 恢复 eid:", eid.value);
	}
});

onBeforeUnmount(() => {
	document.removeEventListener("click", handleClickOutside);
});

const eid = ref("");
const waterHeight = ref("");
const flowSpeed = ref("");
const waterDirection = ref("");
const rippleScale = ref("");

const updateWaterMaterial = async () => {
	try {
		if (!eid.value) {
			logger.error("未获取到动态水体eid:", eid.value);
		}
		const guid = "";
		const direction = waterDirection.value || 30;
		const speed = flowSpeed.value || 0.5;
		const ripple = rippleScale.value || 1.0;
		await dynamicWaterControl.updateMaterial(
			guid,
			eid.value,
			direction,
			speed,
			ripple
		);
		logger.debug("材质参数已更新:", direction, speed, ripple);
	} catch (error) {
		logger.error("自动填充失败:", error.message);
	}
};

const handleGenerateWater = async () => {
	if (eid.value) {
		logger.debug("删除旧动态水体", eid.value);
		const eids = [eid.value];
		const res = await sceneControl.clear(eids);
		logger.debug("删除旧动态水体结果:", res);
		eid.value = null;
		localStorage.removeItem('dynamicWaterEid');
	}
	try {
		const guid = "";
		const path = uploadedData.value;
		const offset = [0, 0, -13];
		const response = await dynamicWaterControl.generateWaterSurface(
			guid,
			path,
			offset
		);
		logger.debug("动态水体接口返回", response);
		eid.value = response.result.sceneChangeInfo.addedEids[0];
		localStorage.setItem('dynamicWaterEid', eid.value);
		logger.debug("水体生成成功", eid.value);
	} catch (error) {
		logger.error("生成水体失败:", error);
	}
};

const handleDeleteWater = async () => {
	const eids = [eid.value];
	await sceneControl.clear(eids);
	eid.value = null;
  	localStorage.removeItem('dynamicWaterEid');
};

const handleLoadSection = async () => {
	try {
		const guid = "";
		const path = uploadedCsvData.value;
		if (eid.value) {
			const res = await dynamicWaterControl.loadRiverSectionData(
				guid,
				eid.value,
				path
			);
			logger.debug("读取断面响应：", res);
			uploadCsvStatus.value = "embedded";
		} else {
			logger.error("未获取到动态水体eid:", eid.value);
		}
	} catch (error) {
		logger.error("加载失败:", error);
	}
};

const handleDriveSection = async () => {
	try {
		const guid = "";
		if (eid.value && riverSections.value.length > 0) {
			const res = await dynamicWaterControl.raiseRiverSection(
				guid,
				eid.value,
				riverSections.value
			);
			logger.debug("断面驱动响应：", res);
		}
	} catch (error) {
		logger.error("驱动失败:", error);
	}
};

const raiseWater = async () => {
	try {
		if (!eid.value) {
			logger.error("未获取到动态水体eid:", eid.value);
		}
		const guid = "";
		const changeHeight = parseFloat(waterHeight.value);
		await dynamicWaterControl.raiseWaterSurface(guid, eid.value, changeHeight);
		logger.debug("水位抬升操作:", changeHeight);
	} catch (error) {
		logger.error("水位抬升失败:", error.message);
	}
};
</script>

<style scoped>
.set-container {
	position: absolute;
	top: 28%;
	left: 50%;
	transform: translate(-50%, -50%);
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	grid-template-rows: repeat(2, auto);
	gap: 5px 40px;
	z-index: 10;
}

.setting-group {
	position: relative;
	min-width: 160px;
	z-index: 20;
}

.setting-label {
	display: flex;
	justify-content: space-between;
	font-size: 12px;
	color: #a9bceb;
	margin-bottom: 3px;
	z-index: 10;
}

.setting-label span:last-child {
	text-decoration: underline;
	cursor: pointer;
}

.setting-input {
	position: relative;
	width: 160px;
	height: 25px;
	padding: 8px;
	background: rgba(10, 22, 49, 0.7);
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

.mask-background {
	position: absolute;
	top: 68%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 95%;
	height: 40%;
	border: 2px solid color-mix(in srgb, #808080 50%, transparent);
	box-shadow: 0 2px 6px hsl(0 0% 0% / 0.3);
	background: linear-gradient(
		to right,
		color-mix(in srgb, white 10%, transparent) 0% 49.9%,
		#808080 50%,
		color-mix(in srgb, #808080 20%, transparent) 50.1% 100%
	);
	border-radius: 10px;
	white-space: normal;
	color: #fff;
	z-index: 5;
}

.left-title {
	left: 10px;
	position: absolute;
	top: 5px;
	font-size: 14px;
	font-weight: bold;
}

.left-box,
.right-box {
	position: absolute;
	top: 35px;
	right: 10px;
	width: 45%;
	height: 30%;
	border: 1px dashed #fff;
	border-radius: 5px;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
}

.left-right-status {
	position: absolute;
	left: 35%;
	top: 5px;
	font-size: 14px;
	font-weight: bold;
	color: #ff5555;
}

.upload-folder,
.upload-file {
	font-size: 12px;
	text-align: center;
}

.generate-btn,
.delete-btn,
.generate-btn-csv,
.drive-btn-csv {
	position: absolute;
	left: 3%;
	bottom: 5px;
	padding: 5px 10px;
	background: linear-gradient(145deg, #067ef7, #0151c9);
	color: #e0f7ff;
	border: none;
	border-radius: 8px;
	cursor: pointer;
	transition: all 0.4s;
	font-weight: 600;
	letter-spacing: 0.5px;
	text-transform: uppercase;
	font-size: 14px;
	box-shadow: 0 0 10px rgba(0, 200, 255, 0.5),
		inset 0 0 10px rgba(0, 200, 255, 0.3);
	overflow: hidden;
	z-index: 1;
	transition: all 0.3s ease;
}

.generate-btn:hover {
	box-shadow: 0 8px 20px rgba(0, 100, 255, 0.5),
		inset 0 0 15px rgba(0, 200, 255, 0.3);
	background: linear-gradient(145deg, #0088ff, #0055cc);
}

.generate-btn-csv:hover {
	box-shadow: 0 8px 20px rgba(0, 100, 255, 0.5),
		inset 0 0 15px rgba(0, 200, 255, 0.3);
	background: linear-gradient(145deg, #0088ff, #0055cc);
}

.drive-btn-csv:hover {
	box-shadow: 0 8px 20px rgba(0, 100, 255, 0.5),
		inset 0 0 15px rgba(0, 200, 255, 0.3);
	background: linear-gradient(145deg, #0088ff, #0055cc);
}

.generate-btn:active {
	transform: translateY(-2px);
	box-shadow: 0 2px 10px rgba(0, 100, 255, 0.4),
		inset 0 0 10px rgba(0, 200, 255, 0.3);
}

.generate-btn-csv:active {
	transform: translateY(-2px);
	box-shadow: 0 0 5px rgba(0, 150, 255, 0.3),
		inset 0 0 15px rgba(0, 150, 255, 0.5);
}

.drive-btn-csv:active {
	transform: translateY(-2px);
	box-shadow: 0 2px 10px rgba(0, 100, 255, 0.4),
		inset 0 0 10px rgba(0, 200, 255, 0.3);
}

.delete-btn {
	position: absolute;
	left: 28%;
}

.generate-btn-csv {
	position: absolute;
	left: 53%;
}

.drive-btn-csv {
	position: absolute;
	left: 78%;
}

.right-status {
	position: absolute;
	right: 15px;
	top: 5px;
	font-size: 14px;
	font-weight: bold;
	color: #ff5555;
}

.uploaded {
	color: #00ff00;
}

.right-status.uploaded-csv {
	color: #00ff00;
}

.right-status.embedded-csv {
	color: #55e5f8;
}
</style>
