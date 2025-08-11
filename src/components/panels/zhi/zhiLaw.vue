<template>
  <BasePanel 
    :class="[$attrs.class]"
    :style="{ 
      transform: `scale(${props.panelScale})`,
    }">
    <template #title>法律法规</template>
    <template #Panelcontent>
      <div class="table-container">
        <table class="duty-table">
          <thead>
            <tr>
              <th>法律法规名称</th>
              <th>法律性质</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in systemList" :key="index" @click="openPdf(item.name)">
              <td class="law-name">{{ item.name }}</td>
              <td class="law-type">{{ item.type }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </BasePanel>
  <BaseFileDialog v-if="showFileDialog" :pdfUrl="currentPdf" @close="showFileDialog = false" />
</template>

<script setup>
import { ref } from 'vue';
import BasePanel from '@/components/common/basePanel.vue';
import BaseFileDialog from '@/components/common/baseFileDialog.vue';
import waterLawPdf from '@/assets/files/water-law.pdf';
import waterPollutionLawPdf from '@/assets/files/water-pollution-law.pdf';
import floodControlRegulationPdf from '@/assets/files/flood-control-regulation.pdf';

const showFileDialog = ref(false);
const currentPdf = ref('');
const props = defineProps({
    panelScale: {
      type: Number,
      default: 1.0
    }
  });

const systemList = ref([
  { name: '中华人民共和国水法', type: '法律' },
  { name: '中华人民共和国水污染防治法', type: '法律' },
  { name: '中华人民共和国防汛条例', type: '法律' },
  { name: '中华人民共和国水库大坝安全管理条例', type: '法律' },
  { name: '水库大坝安全监测管理办法', type: '法规' },
  { name: '水利标准化工作管理办法', type: '法规' },
  { name: '水闸工程安全运行监督检查规范化指导手册', type: '法规' },
  { name: '湖北省水库管理条例', type: '地方性法规' },
  { name: '湖北省水利工程管理条例', type: '地方性法规' },
  { name: '湖北省节约用水条例', type: '地方性法规' }
]);


const pdfResources = {
  '中华人民共和国水法': waterLawPdf,
  '中华人民共和国水污染防治法': waterPollutionLawPdf,
  '中华人民共和国防汛条例': floodControlRegulationPdf
};

const openPdf = (lawName) => {
  currentPdf.value = pdfResources[lawName];
  showFileDialog.value = true;
};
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
  width: 70%;
  text-align: center;
}

td:nth-child(2) {
  width: 30%;
  text-align: center;
}

.law-name {
  font-family: 'Arial Black', sans-serif;
  font-size: 16px;
  transform: skew(-5deg);
  color: #fff;
}

.law-type {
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
