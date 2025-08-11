<template>
  <div 
    class="popup-container" 
    v-if="internalShowPopup"
    :style="{ zIndex: 1000 }"
    ref="popupRef"
  >
    <img 
      :src="background" 
      class="background-popup" 
    >
    <div class="popup-title">
      <slot name="title">{{ title }}</slot>
    </div>

    <div class="popup-content" @scroll="handleScroll">
      <slot name="content">{{ content }}</slot>
    </div>

    <div class="button-group">
      <img
        :src="confirmBtn"
        class="confirm-btn"
        @click="handleConfirm"
      >
      <img
        :src="cancelBtn"
        class="cancel-btn"
        @click="handleCancel"
      >
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import popupBackgroundHorizontal from '@/assets/common/popup_background_vertical.png';
import cancelIcon from '@/assets/common/cancel.png';
import confirmIcon from '@/assets/common/confirm.png';

const emit = defineEmits(['confirm', 'cancel']);
const props = defineProps({
  background: {
    type: String,
    default: popupBackgroundHorizontal
  },
  title: {
    type: String,
    default: '提示'
  },
  cancelBtn: {
    type: String,
    default: cancelIcon
  },
  confirmBtn: {
    type: String,
    default: confirmIcon
  }
});

const internalShowPopup = ref(false);
const popupRef = ref(null);

const handleKeyPress = (event) => {
  if (!internalShowPopup.value) return;
  if (event.key === 'Enter') {
    handleConfirm();
  } else if (event.key === 'Escape') {
    handleCancel();
  }
};

const show = () => {
  internalShowPopup.value = true;
  nextTick(() => {
    if (popupRef.value) {
      popupRef.value.focus();
    }
  });
};

const hide = () => {
  internalShowPopup.value = false;
};

const handleConfirm = () => {
  emit('confirm');
  hide();
};

const handleCancel = () => {
  emit('cancel');
  hide();
};

const handleScroll = (event) => {
  event.stopPropagation();
};

onMounted(() => {
  window.addEventListener('keydown', handleKeyPress);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress);
});

defineExpose({
  show,
  hide
});
</script>

<style scoped>
.popup-container {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(90vw, 350px);
  height: auto;
  max-width: 90vw;
  max-height: 90vh;
  aspect-ratio: 16/9;
  outline: none;
}

.background-popup {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  z-index: -1;
  pointer-events: none;
  user-select: none;
}

.popup-title {
  position: absolute;
  top: 10px;
  left: 20px;
  z-index: 10;
  color: #4fc3f7;
  font-size: 16px;
  font-weight: bold;
  text-shadow: 
    0 0 5px #00bcd4,
    0 0 10px rgba(0, 188, 212, 0.5);
  font-family: 'Arial', sans-serif;
  pointer-events: none;
  max-width: 80%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.popup-content {
  position: absolute;
  top: 60px;
  left: 25px;
  right: 30px;
  bottom: 80px;
  overflow-y: auto;
  font-size: 14px;
  font-weight: bold;
  z-index: 10;
  color: #bbdefb;
  font-family: 'Arial', sans-serif;
  padding: 5px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,0.3) rgba(0,0,0,0.1);
}

.popup-content::-webkit-scrollbar {
  width: 6px;
}

.popup-content::-webkit-scrollbar-track {
  background: rgba(0,0,0,0.1);
  border-radius: 3px;
}

.popup-content::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.3);
  border-radius: 3px;
}

.button-group {
  position: absolute;
  bottom: 15px;
  left: 50%;
  transform: translateX(-50%);
  width: auto;
  display: flex;
  gap: 60px;
  z-index: 20;
  align-items: center;
  padding: 0 20px;
}

.cancel-btn, .confirm-btn {
  width: 80px;
  height: auto;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s ease;
  user-select: none;
}

.cancel-btn:hover, .confirm-btn:hover {
  filter: brightness(1.3);
  transform: scale(1.05);
}

.cancel-btn:active, .confirm-btn:active {
  transform: scale(0.98);
  filter: brightness(0.95);
}

</style>