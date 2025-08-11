<template>
	<BasePanel
		:style="{
			transform: `scale(${props.panelScale})`,
		}">
		<template #title>实时监控</template>
		<template #Panelcontent>
			<div class="video-container">
				<video
					ref="videoPlayer"
					class="video-js vjs-big-play-centered"
					controls
					preload="auto"></video>
			</div>
		</template>
	</BasePanel>
</template>

<script setup>
import "video.js/dist/video-js.css";
import { ref, onMounted, onUnmounted } from "vue";
import videojs from "video.js";
import BasePanel from "@/components/common/basePanel.vue";
import droneVideo from '@/assets/video/drone.mp4';

const panelScale = ref(1);
const videoPlayer = ref(null);
const videoOptions = ref({
	sources: [
		{
			src: droneVideo,
			type: "video/mp4",
		},
	],
	preload: "metadata",
	playbackRates: [0.5, 1, 1.5, 2],
	controls: true,
	fluid: true,
	responsive: true,
	language: "zh-CN",
	controlBar: {
		volumePanel: { inline: false },
		pictureInPictureToggle: false,
	},
});

const props = defineProps({
	panelScale: {
		type: Number,
		default: 1.0,
	},
});

onMounted(() => {
	player.value = videojs(videoPlayer.value, videoOptions.value, () => {
		player.value.on("error", (err) => console.error("播放器错误:", err));
	});
});

const player = ref(null);

onUnmounted(() => {
	if (player.value) {
		player.value.dispose();
	}
});
</script>

<style scoped>
.video-container {
	top: -260px;
	right: -10px;
	position: relative;
	width: 95%;
	height: auto;
	background: rgba(0, 0, 0, 0.7);
	z-index: 1;
	border-radius: 12px;
	overflow: hidden;
}

.video-js {
	width: 100%;
	height: 100%;
}

:deep(.vjs-control-bar) {
	background: rgba(0, 0, 0, 0.5) !important;
	border-bottom-left-radius: 12px !important;
	border-bottom-right-radius: 12px !important;
	padding: 8px 12px;
}

:deep(.vjs-big-play-button) {
	border-radius: 50% !important;
	transform: scale(1.2);
}
</style>
