<template>
    <BasePanel 
      :style="{ 
        transform: `scale(${props.panelScale})`,
      }">
      <template #title>工程巡查</template>
      <template #Panelcontent>
        <div class="content-placeholder">
          <div class="info-item" v-for="(item, index) in infoItems" :key="index">
            <img :src="item.imagePath" class="info-image" :alt="`示意图-${item.text.substring(0,4)}`">
            <div class="info-text" v-html="item.text"></div>
        </div>
        </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>巡检部位</th>
                <th>巡检状态</th>
                <th>巡检时间</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>坝顶</td>
                <td>正常</td>
                <td>2025-04-20 08:00:00</td>
              </tr>
              <tr>
                <td>迎水面坝坡</td>
                <td>正常</td>
                <td>2025-04-20 08:00:00</td>
              </tr>
              <tr>
                <td>背水面坝坡</td>
                <td>正常</td>
                <td>2025-04-20 08:00:00</td>
              </tr>
              <tr>
                <td>坝脚</td>
                <td>正常</td>
                <td>2025-04-20 08:00:00</td>
              </tr>
            </tbody>
          </table>
      </template>
    </BasePanel>
</template>
  
<script setup>
import { ref } from 'vue';
import BasePanel from '@/components/common/basePanel.vue';
import inspectionPlan from '@/assets/guan/inspection_plan.svg';
import inspectionRoute from '@/assets/guan/inspection_route.svg';

const infoItems = ref([
  {
    imagePath: inspectionPlan,
    text: '巡检计划: <span class="number-style">3个</span>'
  },
  {
    imagePath: inspectionRoute,
    text: '巡检路线: <span class="number-style">2个</span>'
  }
]);

const props = defineProps({
  panelScale: {
    type: Number,
    default: 1.0
  }
});
</script>
  
<style scoped>
  .content-placeholder {
    position: relative;
    height: auto;
    bottom: 255px;
    left: 15px;
    width: 95%;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    z-index:1;
  }
  
  .info-item {
    display: flex;
    align-items: center;
    height: 40px;
  }
  
  .info-image {
    width: 40px; 
    height: auto;
    margin-right: 10px;
  }
  
  .info-text {
    color: white;
    font-size: 14px;
    font-weight: bold;
  }
  
  .data-table {
    position: absolute;
    left: 10px;
    height: 50%;
    top: 100px;
    width: 95%;
    border-collapse: collapse;
    color: white;
    margin-top: 0;
    font-size: 14px;
    z-index: 1;
    max-height: 200px;
    overflow-y: auto;
    display: block;
  }

  .data-table::-webkit-scrollbar {
    width: 8px;
  }

  .data-table::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
  }

  .data-table::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
  }

  .data-table thead,
  .data-table tbody {
    display: block;
    width: 100%;
  }

  .data-table tr {
    display: table;
    width: 100%;
    table-layout: fixed;
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  }

  .data-table td {
    padding: 10px 15px;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis; 
    max-width: 200px; 
  }

  .data-table th {
    position: sticky;
    top: 0;
    background: linear-gradient(135deg, rgba(1, 97, 165, 0.9), rgba(1, 144, 216, 0.9));
    backdrop-filter: blur(5px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    z-index: 1;
    color: #ffffff;
    font-size: 16px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  :deep(.number-style) {
    font-family: 'Arial Black', sans-serif;
    background: linear-gradient(45deg, #93a3f3, #55e5f8);
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    transform: skew(-5deg);
    display: inline-block;
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
    padding: 0 4px;
    font-size: 18px;
  }

</style>