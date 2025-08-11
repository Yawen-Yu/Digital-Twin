<template>
  <div 
    class="popup-container" 
    ref="containerRef"
  >
    <img 
      :src="background" 
      class="background-popup" 
    >
    <div class="popup-title">
      <slot name="title">{{ fileName }}</slot>
    </div>
    <img 
      :src="buttonState.hover || buttonState.active ? selectedCloseIcon : closeIcon"
      class="close-btn"
      @click="handleClose"
      @mouseover="updateButtonState({ hover: true })"
      @mouseleave="updateButtonState({ hover: false })"
      @mousedown.stop="updateButtonState({ active: true })"
      @mouseup.prevent="updateButtonState({ active: false })"
    >
    <div class="popup-content" @wheel="handleWheel">
      <VuePdfEmbed
        v-if="pdfUrl"
        :source="pdfUrl"
        ref="pdfRef"
        :page="currentPage"
        @loaded="onPDFLoaded"
        :style="{
          width: '100%', 
          height: 'calc(100% - 40px)',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          cursor: 'auto'
        }"
      />
      <slot name="content" v-else>{{ content }}</slot>
    </div>
    <div class="page-controls" v-if="pdfUrl">
      <button @click="handlePageChange('first')" :disabled="currentPage <= 1">首页</button>
      <button @click="handlePageChange('prev')" :disabled="currentPage <= 1">上一页</button>
      <span>{{ currentPage }} / {{ pageCount }}</span>
      <button @click="handlePageChange('next')" :disabled="currentPage >= pageCount">下一页</button>
      <button @click="handlePageChange('last')" :disabled="currentPage >= pageCount">末页</button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, reactive, onMounted } from 'vue';
import VuePdfEmbed from 'vue-pdf-embed';
import dialogBackground from '@/assets/common/popup_background.png';
import closeIconDefault from '@/assets/common/close-default.png';
import closeIconSelected from '@/assets/common/close-selected.png';

const emit = defineEmits(['close']);
const pdfRef = ref(null);
const containerRef = ref(null);
const currentPage = ref(1);
const pageCount = ref(null);
const buttonState = reactive({
  hover: false,
  active: false
});

const updateButtonState = (state) => {
  Object.assign(buttonState, state);
};

const props = defineProps({
    background: {
      type: String,
      default: dialogBackground
    },
    title: {
      type: String,
      default: '无法识别文件名'
    },
    pdfUrl: {
        type: String,
        default: ''
    },
    closeIcon: {
      type: String,
      default: closeIconDefault
    },
    selectedCloseIcon: {
      type: String,
      default: closeIconSelected
    }
});

onMounted(() => {
  if (containerRef.value) {
    containerRef.value.style.zIndex = '1000';
  }
});

const handleClose = () => {
    emit('close');
};

const fileName = computed(() => {
  const rawName = props.pdfUrl 
    ? decodeURIComponent(props.pdfUrl.split('/').pop()).replace('.pdf', '')
    : props.title;
  
  return rawName.length > 25 ? `${rawName.slice(0, 25)}...` : rawName;
});

watch(() => props.pdfUrl, (newVal) => {
    if(newVal) {
        currentPage.value = 1;
    }
});

const onPDFLoaded = (event) => {
  const { numPages, fingerprints } = event._pdfInfo || {};
  pageCount.value = numPages || null;
};

const scale = ref(1.0);

const zoomIn = () => {
  scale.value = Math.min(scale.value + 0.1, 2.0); 
};

const zoomOut = () => {
  scale.value = Math.max(scale.value - 0.1, 0.5);
};

const handleWheel = (e) => {
  if (e.ctrlKey) {
    e.preventDefault();
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  }
};

const handlePageChange = (type) => {
  switch(type) {
    case 'prev': 
      currentPage.value = Math.max(1, currentPage.value - 1);
      break;
    case 'next':
      currentPage.value = Math.min(pageCount.value, currentPage.value + 1);
      break;
    case 'first':
      currentPage.value = 1;
      break;
    case 'last':
      currentPage.value = pageCount.value;
      break;
  }
};
</script>

<style scoped>
  .popup-container {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 460px;
    height: 600px;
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
    text-shadow: 
      0 0 5px #00bcd4,
      0 0 10px rgba(0, 188, 212, 0.5);
    font-family: 'Arial', sans-serif;
    pointer-events: none;
  }
  
  .popup-content {
    position: relative;
    top: 40px;
    left: 15px;
    right: 30px;
    overflow-y: auto;
    width: 95%;
    height: 90%;
    font-size: 14px;
    font-weight: bold;
    z-index: 1; 
    color: #bbdefb;
    font-family: 'Arial', sans-serif;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.3) rgba(255, 255, 255, 0.1);
    pointer-events: auto;
    user-select: auto;
  }

  .popup-content::-webkit-scrollbar {
    width: 8px;
  }

  .popup-content::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
  }

  .popup-content::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
  }
  
  .page-controls {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    z-index: 10;
    margin-bottom: 10px;
    padding: 5px 10px;
  }
  
  .page-controls button {
    padding: 5px 10px;
    background: rgba(0, 72, 144, 0.7);
    border: 1px solid rgba(0, 72, 144, 0.7);
    color: #ffffff;
    border-radius: 20px;
    cursor: pointer;
    font-weight: bold;
    transition: all 0.3s ease;
    min-width: 80px;
    text-align: center;
    position: relative;
    z-index: 11;
  }
  
  .page-controls button:hover:not(:disabled) {
    background: rgba(0, 96, 192, 0.8);
    box-shadow: 
        0 0 5px rgba(0, 96, 255, 1),
        0 0 10px rgba(0, 96, 255, 0.5) inset;
    transform: translateY(-2px);
  }
  
  .page-controls button:disabled {
    background: rgba(0, 72, 144, 0.3);
    border-color: rgba(0, 72, 144, 0.3);
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
  }
  
  .page-controls span {
    color: rgba(0, 72, 144, 0.7);
    font-weight: bold;
    min-width: 70px;
    text-align: center;
    padding: 5px 10px;
    position: relative;
    z-index: 11;
  }

  .close-btn {
    position: absolute;
    top: 6px;
    right: 15px;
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
</style>