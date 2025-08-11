<template>
  <BasePanel 
    :class="[$attrs.class]"
    :style="{ 
      transform: `scale(${props.panelScale})`,
    }">
    <template #title>管理制度</template>
    <template #Panelcontent>
      <div class="table-container">
        <table class="duty-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>制度名称</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="(item, index) in systemList" 
              :key="index"
              @click="openPdf(item.name)"
              style="cursor: pointer;"
            >
              <td class="serial-number">{{ index + 1 }}</td>
              <td class="art-text">{{ item.name }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </BasePanel>
  <BaseFileDialog 
    v-if="showFileDialog"
    :pdfUrl="currentPdf"
    @close="showFileDialog = false"
  />
</template>

<script setup>
import { ref } from 'vue';
import BasePanel from '@/components/common/basePanel.vue';
import BaseFileDialog from '@/components/common/baseFileDialog.vue';
import safetyInspectionManualPdf from '@/assets/files/pump-station-safety-manual.pdf';
import monitoringSystemSpecPdf from '@/assets/files/monitoring-system-spec.pdf';

const pdfResources = {
  '泵站安全巡查工作手册': safetyInspectionManualPdf,
  '泵站计算机监控与视频监视系统施工技术规范（DB34_T 3733-2020）': monitoringSystemSpecPdf,
};

const showFileDialog = ref(false);
const currentPdf = ref('');

const openPdf = (lawName) => {
  currentPdf.value = pdfResources[lawName];
  showFileDialog.value = true;
};

const props = defineProps({
    panelScale: {
      type: Number,
      default: 1.0
    }
  });

const systemList = ref([
  { name: '泵站安全巡查工作手册'},
  { name: '泵站计算机监控与视频监视系统施工技术规范（DB34_T 3733-2020）' },
  { name: '闸门操作制度' },
  { name: '应急管理制度' },
  { name: '工程检查制度' },
  { name: '工程监测制度' },
  { name: '维修养护制度' },
  { name: '调度运行制度' },
  { name: '度汛安全制度' },
  { name: '防汛值班制度' },
  { name: '防汛物资管理制度' },
  { name: '安全生产管理制度' }
]);
</script>

<style scoped>
  .table-container {
    position: absolute;  
    top: 40px;  
    bottom: 40px; 
    left: 10px;
    right: 13px;
    overflow-y: auto;
    z-index: 1;
  }

  .duty-table {
    width: calc(100% - 5px);
    border-collapse: separate;
    border-spacing: 0 8px;
    background-color: rgba(0, 0, 0, 0.2);
    border-radius: 8px;
    overflow: hidden;
  }

  .duty-table th {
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

  .duty-table td {
    padding: 12px 16px;
    font-size: 14px;
    transition: all 0.2s ease-in-out;
  }

  .duty-table tbody tr:nth-child(odd) {
    background: rgba(255, 255, 255, 0.08);
  }

  .duty-table tbody tr:hover {
    background-color: rgba(255, 255, 255, 0.15);
    transform: scale(1.1);
  }

  .table-container::-webkit-scrollbar {
    width: 8px;
  }

  .table-container::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
  }

  .table-container::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
  }

  td:nth-child(1) {
    width: 20%;
    text-align: center;
  }

  td:nth-child(2) {
    width: 80%;
    text-align: center;
  }

  .serial-number {
    font-family: 'Arial Black', sans-serif;
    font-size: 16px;
    transform: skew(-5deg);
    color: #fff;
  }

  .art-text {
    font-family: 'Arial Black', sans-serif;
    font-size: 24px;
    transform: skew(-5deg);
    padding: 0px 5px;
    color: #fff;
    width: fit-content;
    vertical-align: middle;
    line-height: 1.4;
  }
</style>
