<template>
    <BasePanel 
      :style="{ 
        transform: `scale(${props.panelScale})`,
      }"
      :mask="''">
      <template #title>应急预案</template>
      <template #Panelcontent>
        <div class="warning-box" style="top: 10px;">
          <span class="emergency-plan">应急预案</span>
          <span class="underline-text">未有预案生效</span>
        </div>
        <div class="scroll-announcement-container">
          <div 
            class="announcement-item" 
            v-for="(item, index) in items" 
            :key="index"
            :class="{ active: activeIndex === index }"
            @click="toggleActive(index)">
            <div class="item-box">
                <span class="emergency-plan">{{ item.title }}</span><br>
                {{ item.content }}
            </div>
          </div>
        </div>
      </template>
    </BasePanel>
</template>

<script setup>
import {ref} from 'vue';
import BasePanel from '@/components/common/basePanel.vue';

const props = defineProps({
    panelScale: {
      type: Number,
      default: 1.0
    }
  });
const activeIndex = ref(null);
const items = ref([
  {
    title: '规划调度预案',
    content: '初始水位流32.0m，通过开启三孔闸门进行泄洪，开度最大为3.8m，最大下泄流量为251.2m3/s，共持续调控143小时，期间最高水位为36.19m，未超过阶段性控制运用设计洪水位36.61m，大坝处于安全状态。'
  },
  {
    title: '预案 2024082202',
    content: '初始水位流32.0m，通过开启三孔闸门进行泄洪，开度最大为3.8m，最大下泄流量为251.2m3/s，共持续调控143小时，期间最高水位为36.19m，未超过阶段性控制运用设计洪水位36.61m，大坝处于安全状态。'
  },
  {
    title: '预案 2024082203',
    content: '初始水位流32.0m，通过开启三孔闸门进行泄洪，开度最大为3.8m，最大下泄流量为251.2m3/s，共持续调控143小时，期间最高水位为36.19m，未超过阶段性控制运用设计洪水位36.61m，大坝处于安全状态。'
  },
  {
    title: '预案 2024082204',
    content: '初始水位流32.0m，通过开启三孔闸门进行泄洪，开度最大为3.8m，最大下泄流量为251.2m3/s，共持续调控143小时，期间最高水位为36.19m，未超过阶段性控制运用设计洪水位36.61m，大坝处于安全状态。'
  },
]);
const toggleActive = (index) => {
  activeIndex.value = activeIndex.value === index ? null : index;
};
</script>

<style scoped>
.warning-box {
  height: 40px;
  width: calc(100% - 60px);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(to right, 
    rgba(128, 128, 128, 0.2) 0%, 
    rgba(64, 64, 64, 0.3) 100%
  );
  --border-color: rgba(128, 128, 128, 0.2);
  border: 2px solid var(--border-color);
  position: absolute;
  inset: 10px 0 auto 15px;
  z-index: 1;
  padding: 0 15px;
}

.warning-box .underline-text {
  text-decoration: underline;
  color: #ffc000;
  font-size: 14px;
  margin-bottom: 3px;
}

.announcement-item {
  padding: 0 10px 0 4px;
  margin-bottom: 10px;
  transition: all 0.2s ease;
}

.announcement-item.active {
  transform: scale(0.95);
  filter: brightness(0.9);
}

.item-box {
  text-align: justify;
  text-justify: inter-word;
  padding: 10px 12px;
  font-size: 13px;
  font-family: 'Arial Black', sans-serif;
  border: 2px solid color-mix(in srgb, #808080 50%, transparent);
  box-shadow: 0 2px 6px hsl(0 0% 0% / 0.3);
  background-color: color-mix(in srgb, white 10%, transparent);
  border-radius: 10px;
  white-space: normal;
  color: #fff;
}

.scroll-announcement-container {
  position: absolute;
  top: 60px;
  height:460px;
  bottom: 40px;
  left: 10px;
  width:95%;
  overflow-y: auto;
  z-index: 1;
  flex-direction: column;
}

.scroll-announcement-container::-webkit-scrollbar {
  width: 6px;
}
.scroll-announcement-container::-webkit-scrollbar-thumb {
  background: rgba(255,255,255,0.3);
  border-radius: 3px;
}

.emergency-plan {
  font-size: 16px;
  background: linear-gradient(45deg, #1e90ff, #00bfff);
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-weight: bolder;
  display: inline-block;
  margin-bottom: 5px;
}

.base-panel-container :deep(.background) {
  height: 540px;
  width: auto;
}

::v-deep(.panel-title) {
  display: none !important;
}
</style>