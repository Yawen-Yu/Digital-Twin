<template>
	<div class="app-container">
		<CornerMenu />
		<div v-if="showSplashOverlay" class="splash-overlay">
			<button v-if="!isSceneLoading" @click="initRender" :disabled="isLoading">
				{{ isLoading ? '正在启动...' : '点击启动云渲染' }}
			</button>
			<div v-if="isSceneLoading" class="loading-container">
				<div class="loading-progress">
					场景加载中: {{ sceneLoadingProgress }}%
				</div>
				<div class="progress-bar">
					<div
						class="progress"
						:style="{ width: sceneLoadingProgress + '%' }"></div>
				</div>
			</div>
			<div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
		</div>
		<router-view v-if="!showSplashOverlay" />
		<div id="player"></div>
	</div>
</template>

<script setup>
import { ref, provide, onMounted } from 'vue';
import { wdpConfig } from '@/configs/wdpConfig';
import WdpApi from 'wdpapi';
import WimApi from '@wdp-api/wim-api';
import BimApi from '@wdp-api/bim-api';
import CornerMenu from '@/components/menu/cornerMenu.vue';

const App = new WdpApi(wdpConfig);
const showSplashOverlay = ref(true);
const isLoading = ref(false);
const isSceneLoading = ref(false);
const sceneLoadingProgress = ref(0);
const errorMessage = ref('');
provide('wdpApp', App);

onMounted(() => {
	const interval = setInterval(() => {
		sceneLoadingProgress.value += 10;
		if (sceneLoadingProgress.value >= 30) {
			clearInterval(interval);
		}
	}, 1000);
});

// 注册场景事件 - 确保在启动前注册以捕获所有事件
const registerSceneEvents = () => {
	App.Renderer.RegisterSceneEvent([
		{
			name: 'OnWdpSceneIsReady',
			func: ({ result }) => {
				if (result?.progress !== undefined) {
					sceneLoadingProgress.value = result.progress;
					if (result.progress === 100) {
						setTimeout(() => {
							isSceneLoading.value = false;
							showSplashOverlay.value = false;
						}, 5000);
					}
				}
			},
		},
	]);
};

// 注册核心事件
const registerCoreEvents = () => {
	App.Renderer.RegisterEvent([
		{
			name: 'onVideoReady',
			func: () => console.log('视频流连接已建立'),
		},
		{
			name: 'onStopedRenderCloud',
			func: () => {
				console.warn('渲染服务异常中断, 3秒后自动恢复');
				setTimeout(() => window.location.reload(), 3000);
			},
		},
	]);
};

const initRender = async () => {
	try {
		isLoading.value = true;
		isSceneLoading.value = true;
		sceneLoadingProgress.value = 0;
		errorMessage.value = '';

		// 先注册事件，确保能捕获到场景加载事件
		registerSceneEvents();

		// 启动渲染
		await App.Renderer.Start();

		// 注册核心事件
		registerCoreEvents();

		// 安装插件
		setTimeout(async () => {
			await App.Plugin.Install(WimApi);
			await App.Plugin.Install(BimApi);
		}, 30000);
	} catch (error) {
		errorMessage.value = `云渲染初始化失败: ${error.message}`;
		isLoading.value = false;
		isSceneLoading.value = false;
	}
};
</script>

<style scoped>
.app-container {
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
}

html,
body {
	width: 100%;
	height: 100%;
	margin: 0;
	padding: 0;
}

#player {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	z-index: 0;
	object-fit: cover;
}

.splash-overlay {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.9);
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	z-index: 9999;
}

.splash-overlay button {
	padding: 15px 30px;
	font-size: 1.2rem;
	background: #2196f3;
	color: white;
	border: none;
	border-radius: 4px;
	cursor: pointer;
	transition: all 0.3s;
	margin-bottom: 20px;
}

.splash-overlay button:hover {
	background: #0d8bf2;
	transform: translateY(-2px);
	box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.splash-overlay button:disabled {
	background: #64b5f6;
	cursor: not-allowed;
	transform: none;
	box-shadow: none;
}

.error-message {
	color: #ff5252;
	margin-top: 1rem;
	font-size: 1.1rem;
	text-align: center;
	max-width: 80%;
}

.loading-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 80%;
	max-width: 400px;
}

.loading-progress {
	color: #fff;
	font-size: 1.1rem;
	margin-bottom: 10px;
	text-align: center;
}

.progress-bar {
	width: 100%;
	height: 12px;
	background: rgba(255, 255, 255, 0.1);
	border-radius: 6px;
	overflow: hidden;
}

.progress {
	height: 100%;
	background: linear-gradient(90deg, #2196f3, #21cbf3);
	border-radius: 6px;
	transition: width 0.3s ease;
}
</style>
