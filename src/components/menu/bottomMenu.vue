<template>
  <div id="bottom-bg">
    <img :src="bottomBgImage" alt="bottom" class="bg-image">
    <div class="bottom-buttons">
      <div 
        v-for="btn in buttons"
        :key="btn.id"
        class="bottom-btn-container"
      >
        <div class="btn-icon-wrapper">
          <img 
            :src="selectedId === btn.id ? btn.activeImg : btn.defaultImg"
            @click="handleButtonClick(btn)"
            class="bottom-btn"
          >
        </div>
        <span class="btn-text">{{ btn.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, watch } from 'vue';
import { useRoute } from 'vue-router';
import { cameraManager } from '@/utils/wdp/camera';
import bottomBgImage from '@/assets/bottomMenu/bottom-background.png';
import rainDefaultIcon from '@/assets/bottomMenu/rainfall-default.png';
import rainSelectedIcon from '@/assets/bottomMenu/rainfall-selected.png';
import warningDefaultIcon from '@/assets/bottomMenu/warning-default.png';
import warningSelectedIcon from '@/assets/bottomMenu/warning-selected.png';
import floodDefaultIcon from '@/assets/bottomMenu/flood-default.png';
import floodSelectedIcon from '@/assets/bottomMenu/flood-selected.png';
import eventDefaultIcon from '@/assets/bottomMenu/event-rehearsal-default.png';
import eventSelectedIcon from '@/assets/bottomMenu/event-rehearsal-selected.png';

const App = inject('wdpApp');
const cameraControl = cameraManager(App);
const route = useRoute();
const selectedId = ref(null);

const BUTTON_CONFIG = {
  'si-yu': [
    { id: 0, label: '库情预报', defaultImg: rainDefaultIcon, activeImg: rainSelectedIcon, panel: 'dam-panels-group' },
    { id: 1, label: '动态预警', defaultImg: warningDefaultIcon, activeImg: warningSelectedIcon, panel: 'warning-panels-group' },
    { id: 2, label: '仿真预演', defaultImg: floodDefaultIcon, activeImg: floodSelectedIcon, panel: 'simulate-panels-group' },
    { id: 3, label: '事件预案', defaultImg: eventDefaultIcon, activeImg: eventSelectedIcon, panel: 'solution-panels-group' }
  ]
};

const buttons = computed(() => BUTTON_CONFIG[route.name] || []);
const emit = defineEmits(['panel-visibility-changed']);

const togglePanelVisibility = (btn, visible) => {
  if (btn.panel) {
    emit('panel-visibility-changed', { 
      panel: btn.panel,
      visible
    });
  }
};

const handleButtonClick = async (btn) => {
  if (selectedId.value !== null) {
    const prevBtn = buttons.value.find(b => b.id === selectedId.value);
    if (prevBtn) {
      togglePanelVisibility(prevBtn, false);
    }
  }
  selectedId.value = btn.id;
  togglePanelVisibility(btn, true);
};

const initializeFirstButton = () => {
  if (buttons.value.length > 0 && selectedId.value === null) {
    const firstBtn = buttons.value[0];
    selectedId.value = firstBtn.id;
    togglePanelVisibility(firstBtn, true);
  }
};

watch(buttons, initializeFirstButton, { immediate: true });
onMounted(initializeFirstButton);
</script>

<style scoped>
#bottom-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 2;
  width: 100%;
}

.bg-image {
  width: 85%;
  display: block;
  position: relative;
  margin: 0 auto;
}

.bottom-buttons {
  position: absolute;
  bottom: 0px;
  left: 0px;
  right: 0px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 30px;
  flex-wrap: nowrap;
}

.bottom-btn-container {
  display: flex;
  align-items: center;
  gap: 5px;
  position: relative;
}

.btn-icon-wrapper {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.bottom-btn {
  cursor: pointer;
  transform: scale(1.2);
  transition: transform 0.3s ease;
  object-fit: contain;
}

.bottom-btn[src*="-选中.png"] {
  transform: scale(1.2);
}

.btn-text {
  color: white;
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
  position: static;
  transform: none;
}
</style>