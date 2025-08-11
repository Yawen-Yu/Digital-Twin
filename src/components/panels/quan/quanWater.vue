<template>
    <BasePanel 
      :style="{ 
        transform: `scale(${props.panelScale})`,
      }">
      <template #title>实时水情</template>
  
      <template #Panelcontent>
        <div class="content-placeholder">
          <div class="info-item" v-for="(item, index) in infoItems" :key="index">
            <img 
              :src="item.imagePath"
              class="info-image"
              :alt="`示意图-${item.text.substring(0,4)}`"
            >
            <div class="info-text">
              {{ item.text.split(':')[0] }}: 
              <span class="number-style">{{ item.text.split(':')[1] }}</span>
            </div>
          </div>
        </div>
        <div ref="chartRef" class="chart-container"></div>
      </template>
    </BasePanel>
</template>
  
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as echarts from 'echarts';
import BasePanel from '@/components/common/basePanel.vue';
import reservoirCapacity from '@/assets/quan/reservoir_capacity.png';
import waterLevel from '@/assets/quan/water_level.png';
  
const props = defineProps({
  panelScale: {
    type: Number,
    default: 1.0
  }
});

const infoItems = ref([
  {
    imagePath: reservoirCapacity,
    text: '当前库容: 1768.42 万m³'
  },
  {
    imagePath: waterLevel,
    text: '当前水位: 28.46 m'
  },
  {
    imagePath: reservoirCapacity,
    text: '最大库容: 2200 万m³'
  },
  {
    imagePath: waterLevel,
    text: '汛潮水位: 34 m'
  }
]);

const chartRef = ref(null);
const chartInstance = ref(null);

onMounted(() => {
  if (chartRef.value) {
    chartInstance.value = echarts.init(chartRef.value);
    chartInstance.value.setOption({
      grid: {
        top: 40,
        bottom: 10,
        containLabel: true
      },
      legend: {
        show: true,
        textStyle: {
          color: '#fff',
          fontWeight: 'bold'
        },
        top: 10,
        itemGap: 20
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['0', '50', '100', '150', '200', '250'],
        axisLabel: {
          color: '#fff',
          fontWeight: 'bold' 
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: { 
          color: '#fff',
          fontWeight: 'bold'
        }
      },
      series: [
        {
          name: '地面',
          type: 'line',
          smooth: 0.6,
          lineStyle: {
            color: '#ad7a6a',
            width: 2
          },
          itemStyle: {
            color: '#ad7a6a',
            borderColor: '#ad7a6a', 
            borderWidth: 1,        
            symbolSize: 6         
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#ad7a6a' }, 
            ])
          },
          data: [5, 5, 5, 5, 5, 5] 
        },
        {
          name: '水坝',
          type: 'line',
          smooth: 0.6,
          lineStyle: {
            color: '#368c6e',
            width: 2
          },
          itemStyle: {
            color: '#368c6e',
            borderColor: '#368c6e', 
            borderWidth: 1,        
            symbolSize: 6         
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(173, 122, 106, 0.1)' }, 
              { offset: 1, color: 'rgba(173, 122, 106, 0.1)' }
            ])
          },
          data: [5, 5, 5, 38, 38, 5]
        },
        {
          name: '水位',
          type: 'line',
          smooth: 0.6,
          lineStyle: {
            color: '#37a2ff',
            width: 2
          },
          itemStyle: {
            color: '#37a2ff',
            borderColor: '#37a2ff', 
            borderWidth: 1,        
            symbolSize: 6         
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(54, 140, 110, 0.1)' },
              { offset: 1, color: 'rgba(54, 140, 110, 0.1)' }
            ])
          },
          data: [28, 28, 28, 20, 5] 
        }
      ],
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
        formatter: function (params) {
          return `水平距离: ${params[0].name}<br/>` + 
            params.map(item => {
              return `${item.marker} ${item.seriesName}: ${item.value}`
            }).join('<br/>')
        }
      }
    });
  }
});

onBeforeUnmount(() => {
  if (chartInstance.value) {
    chartInstance.value.dispose();
  }
});
</script>
  
<style scoped>
  .content-placeholder {
    position: relative;
    height: auto;
    bottom: 260px;
    left: 20px;
    width: 100%;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    z-index:1;
  }
  
  .info-item {
    display: flex;
    align-items: center;
    height: 40px;
    width: 200px; 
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
    display: flex;
    flex-direction: column;
    line-height: 1.2;
  }
  
  .chart-container {
    right: 30px;
    bottom: 265px;
    width: 450px;
    height: 160px;
    z-index:1;
  }

  .number-style {
    font-family: 'Arial Black', sans-serif;
    background: linear-gradient(45deg, #93a3f3, #55e5f8);
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    transform: skew(-5deg);
    display: inline-block;
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
    font-size: 16px;
  }
  
  </style>