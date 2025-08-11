<template>
    <BasePanel 
      :style="{ 
        transform: `scale(${props.panelScale})`,
      }">
      <template #title>水行政执法</template>
      <template #Panelcontent>
        <div class="content-placeholder">
          <div class="info-item" v-for="(item, index) in infoItems" :key="index">
            <img 
              :src="item.imagePath"
              class="info-image"
            >
            <button 
              class="action-button" 
              :class="{ 'warning': hasViolation }"
              @click="toggleViolation">
              <span v-if="!hasViolation">目前无违法行为</span>
              <span v-else>
                目前存在违法行为
                <a 
                  class="evidence-link">
                  取证记录
                </a>
              </span>
            </button>
          </div>
        </div>
        <div ref="chartRef" class="chart-container"></div>
      </template>
    </BasePanel>
</template>

<script setup>
import * as echarts from 'echarts';
import { ref, onMounted, onBeforeUnmount } from 'vue';
import BasePanel from '@/components/common/basePanel.vue';
import lawRecorderIcon from '@/assets/yu/law_recorder.svg';

const VIOLATION_COLOR = '#d4200a';
const hasViolation = ref(false);

const toggleViolation = () => {
  hasViolation.value = !hasViolation.value;
};

const props = defineProps({
    panelScale: {
      type: Number,
      default: 1.0
    }
  });

const infoItems = ref([
  {
    imagePath: lawRecorderIcon,
    text: '总库容: 2200 万m³'
  }
]);
const chartRef = ref(null);
const chartInstance = ref(null);

onMounted(() => {
  if (chartRef.value) {
    chartInstance.value = echarts.init(chartRef.value);
    chartInstance.value.setOption({
      tooltip: {
        trigger: 'item',
        formatter: '{b}'
      },
      series: [
        {
          type: 'graph',
          layout: 'none',
          symbolSize: [70, 60], 
          symbol: 'rect',
          roam: true,
          label: {
            show: true,
            position: 'inside',
            color: '#F5F5DC',
            fontSize: 14,
            fontWeight: 'bold'
          },
          edgeSymbol: ['none', 'arrow'],
          edgeSymbolSize: [0, 10],
          data: [
            {
              name: '现场检查',
              x: 50,
              y: 30,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 0,
                  colorStops: [
                    { offset: 0, color: 'rgba(0, 40, 85, 0.9)' },
                    { offset: 1, color: 'rgba(0, 150, 255, 0.9)' }
                  ]
                },
                shadowBlur: 10,
                shadowColor: 'rgba(0, 150, 255, 0.7)',
                borderColor: 'rgba(0, 150, 255, 0.7)',
                borderWidth: 1.5,
              }
            },
            {
              name: '立案调查',
              x: 180,
              y: 30,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 0,
                  colorStops: [
                    { offset: 0, color: 'rgba(0, 40, 85, 0.9)' },
                    { offset: 1, color: 'rgba(0, 150, 255, 0.9)' }
                  ]
                },
                shadowBlur: 10,
                shadowColor: 'rgba(0, 150, 255, 0.7)',
                borderColor: 'rgba(0, 150, 255, 0.7)',
                borderWidth: 1.5,
              }
            },
            {
              name: '调查终结',
              x: 310,
              y: 30,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 0,
                  colorStops: [
                    { offset: 0, color: 'rgba(0, 40, 85, 0.9)' },
                    { offset: 1, color: 'rgba(0, 150, 255, 0.9)' }
                  ]
                },
                shadowBlur: 10,
                shadowColor: 'rgba(0, 150, 255, 0.7)',
                borderColor: 'rgba(0, 150, 255, 0.7)',
                borderWidth: 1.5,
              }
            },
            {
              name: '事先告知',
              x: 50,
              y: 100,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 0,
                  colorStops: [
                    { offset: 0, color: 'rgba(0, 40, 85, 0.9)' },
                    { offset: 1, color: 'rgba(0, 150, 255, 0.9)' }
                  ]
                },
                shadowBlur: 10,
                shadowColor: 'rgba(0, 150, 255, 0.7)',
                borderColor: 'rgba(0, 150, 255, 0.7)',
                borderWidth: 1.5,
              }
            },
            {
              name: '处罚决定',
              x: 180,
              y: 100,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 0,
                  colorStops: [
                    { offset: 0, color: 'rgba(0, 40, 85, 0.9)' },
                    { offset: 1, color: 'rgba(0, 150, 255, 0.9)' }
                  ]
                },
                shadowBlur: 10,
                shadowColor: 'rgba(0, 150, 255, 0.7)',
                borderColor: 'rgba(0, 150, 255, 0.7)',
                borderWidth: 1.5,
              }
            },
            {
              name: '结案归档',
              x: 310,
              y: 100,
              itemStyle: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 0,
                  colorStops: [
                    { offset: 0, color: 'rgba(0, 40, 85, 0.9)' },
                    { offset: 1, color: 'rgba(0, 150, 255, 0.9)' }
                  ]
                },
                shadowBlur: 10,
                shadowColor: 'rgba(0, 150, 255, 0.7)',
                borderColor: 'rgba(0, 150, 255, 0.7)',
                borderWidth: 1.5,
              }
            }
          ],
          links: [
            {
              source: '现场检查',
              target: '立案调查',
              lineStyle: {
                color: 'rgba(0, 200, 255, 0.8)',
                width: 2,
                shadowBlur: 3,
                shadowColor: 'rgba(0, 200, 255, 0.5)'
              }
            },
            {
              source: '立案调查',
              target: '调查终结',
              lineStyle: {
                color: 'rgba(0, 200, 255, 0.8)',
                width: 2,
                shadowBlur: 3,
                shadowColor: 'rgba(0, 200, 255, 0.5)'
              }
            },
            {
              source: '调查终结',
              target: '结案归档',
              lineStyle: {
                color: 'rgba(0, 200, 255, 0.8)',
                width: 2,
                shadowBlur: 3,
                shadowColor: 'rgba(0, 200, 255, 0.5)'
              }
            },
            {
              source: '结案归档',
              target: '处罚决定',
              lineStyle: {
                color: 'rgba(0, 200, 255, 0.8)',
                width: 2,
                shadowBlur: 3,
                shadowColor: 'rgba(0, 200, 255, 0.5)'
              }
            },
            {
              source: '处罚决定',
              target: '事先告知',
              lineStyle: {
                color: 'rgba(0, 200, 255, 0.8)',
                width: 2,
                shadowBlur: 3,
                shadowColor: 'rgba(0, 200, 255, 0.5)'
              }
            }
          ],
          lineStyle: {
            opacity: 0.9,
            width: 2
          }
        }
      ]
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
  .evidence-link {
    margin-left: 8px;
    font-size: 14px;
    color: #f7d46dc4;
    text-decoration: underline;
    cursor: pointer;
    transition: color 0.3s ease;
  }

  .evidence-link:hover {
    color: #ffc000;
  }

  .action-button {
    transition: all 0.3s ease;
    cursor: pointer;
    height: 35px;
    width: 350px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    background: rgba(128, 128, 128, 0.2);
    border: 2px solid rgba(128, 128, 128, 0.2);
    color: rgba(255,255,255,0.5); 
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .action-button.warning {
    background-color: v-bind('VIOLATION_COLOR');
    color: white;
    border-color: v-bind('VIOLATION_COLOR');
    box-shadow: 0 4px 8px v-bind('VIOLATION_COLOR');
  }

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
    height: 50px;
  }

  .info-image {
    width: 40px; 
    height: auto;
    margin-right: 10px;
  }

  .chart-container {
    position: absolute;
    top: 60%;
    left: 50%;
    transform: translate(-50%, -50%);
    bottom: 120px;
    width: 400px;
    height: 170px;
    z-index:1;
    padding: 10px;
  }
</style>