<template>
    <BasePanel 
      :style="{ 
        transform: `scale(${props.panelScale})`,
      }">
      <template #title>
        <div class="title-container">
          下游预报剖面图
        </div>
      </template>
      <template #Panelcontent>
        <div ref="chartRef" class="chart-container"></div>
      </template>
    </BasePanel>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as echarts from 'echarts';
import BasePanel from '@/components/common/basePanel.vue';

const chartRef = ref(null);
const chartInstance = ref(null);
const props = defineProps({
    panelScale: {
      type: Number,
      default: 1.0
    }
  });

var xAxisData = [0, 370, 1380, 2340, 3030, 3640, 4460, 5180, 5840];
var riverbed = [5.8, 5.6, 4.7, 4.1, 3.9, 5.0, 4.5, 3.3, 2.9];
var waterLevel = [7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0, 7.0];
var leftBank = [15.0, 15.2, 15.5, 15.8, 15.6, 15.3, 15.0, 14.8, 13.2];
var rightBank = [12.8, 13.1, 13.4, 13.7, 13.5, 13.2, 12.9, 12.7, 13.0];

onMounted(() => {
  const resizeObserver = new ResizeObserver(() => {
    if (chartRef.value?.clientWidth > 0 && chartRef.value?.clientHeight > 0) {
      if (!chartInstance.value) {
        chartInstance.value = echarts.init(chartRef.value);
        chartInstance.value.setOption(getRainfallFlowOption(xAxisData, riverbed, waterLevel, leftBank, rightBank));
      }
    }
  });

  if (chartRef.value) {
    resizeObserver.observe(chartRef.value);
  }

  onBeforeUnmount(() => {
    resizeObserver.disconnect();
    if (chartInstance.value) {
      chartInstance.value.dispose();
      chartInstance.value = null;
    }
  });
});

const getRainfallFlowOption = (xAxisData, riverbed, waterLevel, leftBank, rightBank) => ({
    tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(0,0,0,0.7)',
        textStyle: {
            color: '#fff'
        },
        formatter: function(params) {
            return params[0].name + '<br/>' +
                params.map(function(item) {
                    return item.marker + ' ' + item.seriesName + ': ' + item.value;
                }).join('<br/>');
        }
    },
    legend: {
        data: ['河底高程', '水位', '左岸高程', '右岸高程'],
        textStyle: {
            color: '#fff'
        },
        top: 30,
        right: 20
    },
    grid: {
        left: '0%',
        right: '0%',
        top: '20%',
        bottom: '10%',
        containLabel: true
    },
    xAxis: {
        type: 'category',
        data: xAxisData,
        boundaryGap: false,
        axisLine: {
            lineStyle: {
                color: '#fff',
                width: 2
            }
        },
        axisLabel: {
            color: '#fff',
            fontSize: 12,
            fontWeight: 'bold'
        },
        splitLine: {
            show: true,
            lineStyle: {
                color: 'rgba(255,255,255,0.3)',
                type: 'dashed',
                width: 1
            }
        }
    },
    yAxis: {
        type: 'value',
        axisLine: {
            lineStyle: {
                color: '#fff',
                width: 2
            }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.3)',
            type: 'dashed',
            width: 1
        }
      },
    },
    series: [
      {
          name: '河底高程',
          type: 'line',
          smooth: 0.5,
          symbol: 'none',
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
          data: riverbed
      },
      {
          name: '水位',
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: {
            width: 1,
            color: '#37a2ff',
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#00f2fe40' },
              { offset: 0.9, color: '#0052d940' }
            ])
          },
          itemStyle: {
            color: '#37a2ff',
            borderColor: '#37a2ff', 
            borderWidth: 1,        
            symbolSize: 6         
          },
          data: waterLevel
      },
      {
          name: '左岸高程',
          type: 'line',
          smooth: true,
          symbol: 'none',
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
          data: leftBank
      },
      {
          name: '右岸高程',
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: {
            color: '#FF6699',
            width: 2
          },
          itemStyle: {
            color: '#FF6699',
            borderColor: '#FF6699', 
            borderWidth: 1,        
            symbolSize: 6         
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(173, 122, 106, 0.1)' }, 
              { offset: 1, color: 'rgba(173, 122, 106, 0.1)' }
            ])
          },
          data: rightBank
        },
    ]
});
</script>

<style scoped>
  .title-container {
    width: 320px;
    display: flex;
    align-items: top;
    color: white;
  }

  .chart-container {
    width: 100%;              
    height: 300px;            
    min-height: 220px;
    top: -300px;             
    position: relative;      
    margin: auto;          
    z-index: 1;
    background: rgba(0,0,0,0.1);
    border-radius: 8px;
    padding: 10px;
    box-shadow: 0 0 10px rgba(0,0,0,0.2);
  }
</style>