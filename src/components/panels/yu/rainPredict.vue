<template>
    <BasePanel 
      :style="{ 
        transform: `scale(${props.panelScale})`,
      }">
      <template #title>
        <div class="title-container">
          水情预报
          <select v-model="selectedOption" class="time-select" @mousedown.stop>
            <option 
              v-for="option in timeOptions" 
              :key="option.value" 
              :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>
      </template>
      <template #Panelcontent>
        <div ref="chartRef" class="chart-container"></div>
      </template>
    </BasePanel>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import * as echarts from 'echarts';
import BasePanel from '@/components/common/basePanel.vue';

const selectedOption = ref('1h');
const timeOptions = ref([
  { value: '1h', label: '未来1小时' },
  { value: '12h', label: '未来12小时' },
  { value: '1d', label: '未来1天' }
]);

watch(selectedOption, (newVal) => {
  if (chartInstance.value) {
    const points = newVal === '1h' ? 7 : (newVal === '12h' ? 13 : 25); 
    const newDates = generateDates(config.dateRange.start, points);
    const { rainfall, flow } = generateSimulatedData(newDates, config.rain, config.flow);
    
    chartInstance.value.setOption({
      xAxis: {
        data: newDates
      },
      series: [
        { data: flow },
        { data: rainfall }
      ]
    });
  }
});
const props = defineProps({
    panelScale: {
      type: Number,
      default: 1.0
    }
  });

const chartRef = ref(null);
const chartInstance = ref(null);

 const config = {
  dateRange: { start: new Date() },
  rain: { base: 0.5, peak: 2.5, noise: 0.3 },
  flow: { base: 20, peak: 500, noise: 20 }
};

function generateDates(startDate, hours) {
  return Array.from({length: hours}, (_, i) => {
    const date = new Date(startDate);
    date.setHours(date.getHours() + i);
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  });
}

function generateSimulatedData(dates, rainConfig, flowConfig) {
  return dates.reduce((acc, _, i) => {
    const timeFactor = Math.sin(i * 0.3);
    const rain = Math.max(0, rainConfig.base + 
      (rainConfig.peak - rainConfig.base) * Math.exp(-i/8) + 
      (Math.random() - 0.5) * rainConfig.noise);
    
    const flow = Math.max(0, flowConfig.base + 
      (flowConfig.peak - flowConfig.base) * Math.exp(-i/10) * (0.8 + 0.4 * timeFactor) +
      (Math.random() - 0.5) * flowConfig.noise);

    acc.rainfall.push(rain);
    acc.flow.push(flow);
    return acc;
  }, { rainfall: [], flow: [] });
}

const dates = generateDates(config.dateRange.start, config.dateRange.hours);
generateSimulatedData(dates, config.rain, config.flow);

onMounted(() => {
  const resizeObserver = new ResizeObserver(() => {
    if (chartRef.value?.clientWidth > 0 && chartRef.value?.clientHeight > 0) {
      if (!chartInstance.value) {
        const initialPoints = 7;
        const initialDates = generateDates(config.dateRange.start, initialPoints);
        const { rainfall, flow } = generateSimulatedData(initialDates, config.rain, config.flow);
        chartInstance.value = echarts.init(chartRef.value);
        chartInstance.value.setOption(getRainfallFlowOption(initialDates, rainfall, flow));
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

onBeforeUnmount(() => {
  if (chartInstance.value) {
    chartInstance.value.dispose();
    chartInstance.value = null;
  }
});

const getRainfallFlowOption = (dates, rainfallData, flowData) => ({
  grid: {
    bottom: 70,
    left: '11%',
  },
  tooltip: {
    trigger: 'axis',
    formatter: function(params) {
      let result = params[0].axisValue + '<br/>';
      params.forEach(item => {
        result += `${item.marker} ${item.seriesName}: ${item.value.toFixed(2)}${item.seriesIndex === 0 ? 'm³/s' : 'mm'}<br/>`;
      });
      return result;
    }
  },
  legend: {
    data: ['入库流量', '降雨量'],
    top: 30,
    textStyle: {
      color: '#fff'
    }
  },
  dataZoom: [{
    show: true,
    realtime: true,
    start: 0,
    end: 100,
    moveOnMouseMove: false
  }],
  xAxis: [
    {
      type: 'category',
      boundaryGap: false,
      axisLine: { 
        onZero: false,
        lineStyle: {
          color: '#fff'
        }
      },
      axisLabel: {
        color: '#fff'
      },
      data: dates,
    }
  ],
  yAxis: [
    {
      name: '入库流量(m³/s)',
      type: 'value',
      axisLabel: {
        color: '#fff'
      },
      nameTextStyle: {
        color: '#fff'
      }
    },
    {
      name: '降雨量(mm)',
      nameLocation: 'start',
      alignTicks: true,
      type: 'value',
      inverse: true,
      axisLabel: {
        color: '#fff'
      },
      nameTextStyle: {
        color: '#fff'
      }
    }
  ],
  series: [
    {
      name: '入库流量',
      type: 'line',
      areaStyle: {},
      lineStyle: {
        width: 1
      },
      emphasis: {
        focus: 'series'
      },
      markArea: {
        silent: true,
        itemStyle: {
          opacity: 0.3
        }
      },
      data: flowData
    },
    {
      name: '降雨量',
      type: 'line',
      yAxisIndex: 1,
      areaStyle: {},
      lineStyle: {
        width: 1
      },
      emphasis: {
        focus: 'series'
      },
      markArea: {
        silent: true,
        itemStyle: {
          opacity: 0.3
        }
      },
      data: rainfallData
    }
  ]
});
</script>

<style scoped>
  .title-container {
    width: 320px;
    display: flex;
    align-items: top;
  }

  .chart-container {
    width: 100%;              
    height: 280px;            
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

  .time-select {
    margin-left: auto;
    position: relative;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.3);
    color: white;
    padding: 2px 4px;
    border-radius: 6px;
    font-weight: normal;
    font-size: 12px;
  }

  .time-select:focus {
    outline: 1px solid #3a7bd5;
  }

  .time-select:hover {
    border-color: #3a7bd5;
  }

  .time-select option {
    background: #2a2a2a;
    color: white;
    padding: 8px;
  }
</style>
