<template>
    <BasePanel 
      :style="{ 
        transform: `scale(${props.panelScale})`,
      }">
      <template #title>应急管理</template>
  
      <template #Panelcontent>
          <table class="data-table">
            <thead>
              <tr>
                <th>名称</th>
                <th>仓库</th>
                <th>数量</th>
                <th>日期</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>橡胶电缆YC4*6</td>
                <td>长沙水库防汛仓库</td>
                <td>2000</td>
                <td>米</td>
              </tr>
              <tr>
                <td>橡胶电缆YC3*6</td>
                <td>长沙水库防汛仓库</td>
                <td>2000</td>
                <td>米</td>
              </tr>
              <tr>
                <td>橡胶电缆YC2*2.5</td>
                <td>长沙水库防汛仓库</td>
                <td>2000</td>
                <td>米</td>
              </tr>
              <tr>
                <td>铝芯铠装电缆</td>
                <td>长沙水库防汛仓库</td>
                <td>1400</td>
                <td>米</td>
              </tr>
            </tbody>
          </table>
      </template>
    </BasePanel>
</template>
  
<script setup>
import BasePanel from '@/components/common/basePanel.vue';

const props = defineProps({
  panelScale: {
    type: Number,
    default: 1.0
  }
});
</script>
  
<style scoped>
  
  .data-table {
    position: absolute;
    left: 10px;
    height: 100%;
    top: 50px;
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

</style>