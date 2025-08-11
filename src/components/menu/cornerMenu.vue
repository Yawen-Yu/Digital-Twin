<template>
  <!-- 时间日期显示 -->
  <div class="time-date-container">
    <div class="time-display">{{ currentTime }}</div>
    <div class="date-display">{{ currentDate }}</div>
  </div>
  
  <div class="corner-buttons-top">
    <!-- 数字助手按钮 -->
    <div 
      class="corner-btn-container"
      :class="{ active: assistantActive }"
    >
      <div class="btn-icon-wrapper">
        <img 
          :src="assistantActive ? menuSelectedIcon : menuDefaultIcon"
          @click="handleAssistantClick"
          class="corner-btn"
          alt="数字助手"
        >
      </div>
    </div>

    <!-- 动态水体按钮 -->
    <div 
      class="corner-btn-container"
      :class="{ active: waterPanelVisible }"
    >
      <div class="btn-icon-wrapper">
        <img 
          :src="waterPanelVisible ? inspectSelectedIcon : inspectDefaultIcon"
          @click="toggleWaterPanel"
          class="corner-btn"
          alt="动态水体"
        >
      </div>
    </div>

    <!-- 天气图标按钮 -->
    <div class="corner-btn-container sunny-container">
      <div class="btn-icon-wrapper">
        <img 
          :src="weatherType === 'sunny' ? sunnyIcon : weatherType === 'rainy' ? rainyIcon : snowyIcon"
          @click="toggleWeatherIcon"
          class="corner-btn"
          alt="天气图标"
        >
      </div>
    </div>
  </div>

  <!-- 数字巡检按钮 -->
  <div 
    class="corner-btn-container-bottom"
    :class="{ active: relocateActive }"
  >
    <div class="btn-icon-wrapper">
      <img 
        :src="relocateActive ? relocateSelectedIcon : relocateDefaultIcon"
        @click="handleInspectionClick"
        class="corner-btn"
        alt="数字巡检"
      >
    </div>
  </div>

  <Chat 
    v-if="showChat"
    :panelScale="1.0"
    class="chat-panel"
  />
  <DynamicWater 
    v-if="waterPanelVisible"
    :panelScale="1.0"
    class="water-panel"
  />
</template>

<script setup>
import { ref, inject, onMounted, onBeforeUnmount } from 'vue';
import { cameraManager } from '@/utils/wdp/camera';
import { weathers } from '@/utils/wdp/weathers';
import Chat from "@/components/chat/chat.vue";
import sunnyIcon from '@/assets/cornerMenu/sunny.svg';
import rainyIcon from '@/assets/cornerMenu/rainy.svg';
import snowyIcon from '@/assets/cornerMenu/snowy.svg';
import DynamicWater from "@/components/menu/dynamicWater.vue";
import inspectDefaultIcon from '@/assets/cornerMenu/inspection-default.svg';
import inspectSelectedIcon from '@/assets/cornerMenu/inspection-selected.svg';
import menuDefaultIcon from '@/assets/cornerMenu/submenu-placeholder-default.svg';
import menuSelectedIcon from '@/assets/cornerMenu/submenu-placeholder-selected.svg';
import relocateDefaultIcon from '@/assets/cornerMenu/relocate-default.svg';
import relocateSelectedIcon from '@/assets/cornerMenu/relocate-selected.svg';

const App = inject('wdpApp');
const cameraControl = cameraManager(App);
const weatherControl = weathers(App);
const emit = defineEmits(['panel-visibility-changed']);

// 时间日期相关
const currentTime = ref('');
const currentDate = ref('');
let timeInterval = null;

// 天气图标状态
const weatherType = ref('sunny');

// 更新时间日期
const updateTimeDate = () => {
  const now = new Date();
  
  // 格式化时间 (HH:mm:ss)
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  currentTime.value = `${hours}:${minutes}:${seconds}`;
  
  // 格式化日期 (YYYY.MM.DD 周X)
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekday = weekdays[now.getDay()];
  currentDate.value = `${year}.${month}.${day} ${weekday}`;
};

// 切换天气图标 - 修改为支持三种天气状态
const toggleWeatherIcon = async () => {
  if (weatherType.value === 'sunny') {
    weatherType.value = 'rainy';
    await weatherControl.setWeather('HeavyRain');
  } else if (weatherType.value === 'rainy') {
    weatherType.value = 'snowy';
    await weatherControl.setWeather('HeavySnow');
  } else {
    weatherType.value = 'sunny';
    await weatherControl.setWeather('Sunny');
  }
};

// 状态管理
const relocateActive = ref(false);
const assistantActive = ref(false);
const showChat = ref(false);
const savedCameraPosition = ref(null);
const waterPanelVisible = ref(false);

// 巡检路径配置
const INSPECTION_FRAMES = [
  { location: [111.49504499671995, 30.4920071281335, 150], rotation: { pitch: -20.5777, yaw: 69.1731 }, time: 15 },
  { location: [111.49778595084892, 30.4822839671132, 80], rotation: { pitch: -22.8669, yaw: 80.2666 }, time: 8 },
  { location: [111.49852151514725, 30.474133782679136, 80], rotation: { pitch: -25.3321, yaw: 87.4861 }, time: 10 },
  { location: [111.49951809393258, 30.470410759665626, 80], rotation: { pitch: -23.8370, yaw: 112.7543 }, time: 10 },
  { location: [111.49583314770601, 30.46332131614555, 80], rotation: { pitch: -23.8370, yaw: 112.7543 }, time: 10 },
  { location: [111.49528834638421, 30.45407886403324, 80], rotation: { pitch: -20.4913, yaw: 94.6174 }, time: 10 },
  { location: [111.49553284877375, 30.44293480494296, 80], rotation: { pitch: -20.4913, yaw: 94.6174 }, time: 10 },
  { location: [111.4990624197082, 30.43458647955899, 80], rotation: { pitch: -22.4283, yaw: 75.9522 }, time: 10 },
  { location: [111.5026593173716, 30.425985131626536, 80], rotation: { pitch: -24.5413, yaw: 91.2717 } }
];

// 巡检功能处理
const handleInspection = async (isActive) => {
  if (isActive) {
    await cameraControl.setCameraStopRoam();
    if (savedCameraPosition.value) {
      await cameraControl.setCameraPose(
        savedCameraPosition.value.location,
        savedCameraPosition.value.rotation
      );
    }
  } else {
    const { location, rotation } = await cameraControl.getCameraInfo();
    savedCameraPosition.value = { location, rotation };
    cameraControl.setCameraPathRoam(INSPECTION_FRAMES);
  }
};

// 数字巡检按钮点击事件
const handleInspectionClick = async () => {
  relocateActive.value = !relocateActive.value;
  
  if (relocateActive.value) {
    // 激活巡检
    await handleInspection(false);
  } else {
    // 停止巡检
    await handleInspection(true);
  }
};

// 切换动态水体面板显示状态
const toggleWaterPanel = () => {
  waterPanelVisible.value = !waterPanelVisible.value;
  
  // 如果打开了动态水体面板，需要关闭数字助手和数字巡检
  if (waterPanelVisible.value) {
    if (assistantActive.value) {
      assistantActive.value = false;
      showChat.value = false;
    }
    if (relocateActive.value) {
      relocateActive.value = false;
      // 停止巡检
      handleInspection(true);
    }
  }
};

// 数字助手按钮点击事件
const handleAssistantClick = () => {
  assistantActive.value = !assistantActive.value;
  showChat.value = assistantActive.value;
  
  // 如果激活了数字助手，需要关闭数字巡检
  if (assistantActive.value && relocateActive.value) {
    relocateActive.value = false;
    // 停止巡检
    handleInspection(true);
  }
};

// 组件挂载时启动时间更新
onMounted(() => {
  updateTimeDate();
  timeInterval = setInterval(updateTimeDate, 1000);
});

// 组件卸载前清理定时器
onBeforeUnmount(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});
</script>

<style scoped>
.time-date-container {
  position: fixed;
  top: 5px;
  left: 40px; 
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  color: white;
  font-size: 18px;
  font-weight: bold;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
  z-index: 10;
}

.sunny-container {
  margin-left: 10px;
}

.time-display {
  font-size: 20px;
  margin-bottom: 2px;
}

.date-display {
  font-size: 16px;
}

.corner-buttons-top {
  position: fixed;
  top: 10px;
  right: 40px;
  display: flex;
  flex-direction: row;
  gap: 10px;
  z-index: 10;
}

.corner-btn-container-bottom {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 10;
}

.corner-btn-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.btn-icon-wrapper {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.corner-btn {
  cursor: pointer;
  transform: scale(1);
  transition: transform 0.3s ease;
  object-fit: contain;
  max-width: 100%;
  max-height: 100%;
}

.chat-panel {
  position: fixed;
  top: 10%;
  left: 75%;
  transform: translate(-50%, -50%);
  z-index: 1;
}

.water-panel {
  position: fixed;
  top: 10%;
  left: 75%;
  transform: translate(-50%, -50%);
  z-index: 1000;
}
</style>