<template>
	<div class="base-panel-container" v-if="internalShowPanel">
		<img :src="background" class="background" alt="panel background" />
		<div class="panel-title">
			<slot name="title">{{ title }}</slot>
		</div>
		<img
			:src="isHovered || isSelected ? selectedCloseIcon : closeIcon"
			class="close-btn"
			@click="handleClose"
			@mouseover="isHovered = true"
			@mouseleave="isHovered = false"
			@mousedown="isSelected = true"
			@mouseup="isSelected = false" />
		<img :src="mask" class="mask" />
		<slot name="Panelcontent"></slot>
	</div>
</template>

<script setup>
import { ref } from 'vue';
import backgroundImage from '@/assets/common/panel-background.png';
import panelMask from '@/assets/common/panel-mask.png';
import closeIconDefault from '@/assets/common/close-default.png';
import closeIconSelected from '@/assets/common/close-selected.png';

const props = defineProps({
	background: {
		type: String,
		default: backgroundImage,
	},
	mask: {
		type: String,
		default: panelMask,
	},
	title: {
		type: String,
		default: '面板标题',
	},
	closeIcon: {
		type: String,
		default: closeIconDefault,
	},
	selectedCloseIcon: {
		type: String,
		default: closeIconSelected,
	},
});

const internalShowPanel = ref(true);
const isSelected = ref(false);
const isHovered = ref(false);

const handleClose = () => {
	internalShowPanel.value = false;
};
</script>

<style scoped>
.panel-title {
	position: absolute;
	top: 6px;
	left: 40px;
	z-index: 3;
	color: #ffffff;
	font-size: 14px;
	font-weight: bold;
	text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.5);
}

.base-panel-container {
	position: absolute;
	top: 10vh;
	z-index: 1;
	transform-origin: left top;
	width: 400px;
	height: 300px;
}

.base-panel-container .background {
	z-index: 1;
	position: relative;
	width: 100%;
	height: 270px;
}

.mask {
	z-index: 2;
	position: relative;
	top: -270px;
}

.close-btn {
	position: absolute;
	top: 6px;
	right: 6px;
	z-index: 4;
	cursor: pointer;
	width: 30px;
	height: 30px;
	padding: 6px;
	box-sizing: border-box;
	transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.close-btn img {
	width: 20px;
	height: 20px;
}

.close-btn:hover {
	filter: brightness(1.2);
	transform: scale(1.05);
}

.close-btn:active {
	transform: scale(0.95) translateY(1px);
	filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.8));
}
</style>
