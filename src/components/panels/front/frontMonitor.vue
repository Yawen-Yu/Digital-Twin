<template>
  <BasePanel 
    :style="{ 
      transform: `scale(${props.panelScale})`,
    }">
    <template #title>供水监测</template>

    <template #Panelcontent>
      <div class="content-placeholder">
        <div 
          class="info-item" 
          v-for="(item, index) in infoItems" 
          :key="index"
          @click="handleItemClick(index)"
          :style="{ 
            background: activeIndex === index
            ? `url(${waterQualityActive}) no-repeat center center / 100% 100%`
            : `url(${waterQualityInactive}) no-repeat center center / 100% 100%`
          }">
          <div class="first-line">
            <img :src="item.imagePath" class="info-image">
            <div class="info-title">{{ item.title }}</div>
          </div>
          <div class="number-style">{{ item.number }}<span class="unit">{{ item.unit }}</span></div>
        </div>
      </div>
      <!-- 新增水温变化图表容器 -->
      <div ref="waterTempChart" class="water-temp-chart-container"></div>
    </template>
  </BasePanel>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';
import BasePanel from '@/components/common/basePanel.vue';
import waterTemperatureIcon from '@/assets/front/water_temperature.svg';
import phValueIcon from '@/assets/front/PH.svg';
import turbidityIcon from '@/assets/front/zhuoDu.svg';
import conductivityIcon from '@/assets/front/conductivity.svg';
import dissolutionRateIcon from '@/assets/front/dissolution_rate.svg';
import codIcon from '@/assets/front/COD.svg';
import totalPhosphorusIcon from '@/assets/front/lin.svg';
import totalNitrogenIcon from '@/assets/front/soil_nitrogen.svg';
import waterQualityActive from '@/assets/front/water_quality_active.png';
import waterQualityInactive from '@/assets/front/water_quality_inactive.png';

const infoItems = ref([
  {
    imagePath: waterTemperatureIcon,
    title:'水温',
    number: '30',
    unit: "°C",
  },
  {
    imagePath: phValueIcon,
    title:'PH',
    number: '10',
    unit: "",
  },
  {
    imagePath: turbidityIcon,
    title:'浊度',
    number: '1200',
    unit: "NTU"
  },
  {
    imagePath: conductivityIcon,
    title:'电导率',
    number: '200',
    unit: "us/cm"
  },
  {
    imagePath: dissolutionRateIcon,
    title:'溶解率',
    number: '1.5',
    unit: "mg/L"
  },
  {
    imagePath: codIcon,
    title:'COD',
    number: '1.5',
    unit: "mg/L"
  },
  {
    imagePath: totalPhosphorusIcon,
    title:'总磷',
    number: '1200',
    unit: "mg/L"
  },
  {
    imagePath: totalNitrogenIcon,
    title:'总氮',
    number: '0.05',
    unit: "mg/L"
  },
]);

const props = defineProps({
  panelScale: {
    type: Number,
    default: 1.0
  }
});

const waterTempChart = ref(null);
const chartInstance = ref(null);

// 添加 activeIndex 响应式变量
const activeIndex = ref(0);

function handleItemClick(index) {
  activeIndex.value = index;
}

// 添加水质参数对应的图表数据
const chartData = ref([
  { // 水温数据
    name: '水温变化(°C)',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [12, 18, 15, 22, 19, 16],
    min: 10,
    max: 30,
  },
  { // PH值数据
    name: 'PH值变化',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [6.5, 7.2, 6.8, 7.5, 7.0, 6.9],
    min: 6,
    max: 8,
  },
  { // 浊度数据
    name: '浊度变化(NTU)',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [1.2, 0.9, 1.1, 0.8, 1.0, 0.95],
    min: 0.5,
    max: 1.5,
  },
  { // 电导率数据
    name: '电导率变化(us/cm)',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [200, 180, 210, 190, 205, 195],
    min: 100,
    max: 300,
  },
  { // 溶解率数据
    name: '溶解氧变化(mg/L)',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [8.5, 7.8, 8.2, 7.5, 8.0, 7.9],
    min: 6,
    max: 10,
  },
  { // COD数据
    name: 'COD变化(mg/L)',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [15, 18, 16, 20, 17, 19],
    min: 10,
    max: 30,
  },
  { // 总磷数据
    name: '总磷变化(mg/L)',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [0.12, 0.09, 0.11, 0.08, 0.10, 0.095],
    min: 0.05,
    max: 0.15,
  },
  { // 总氮数据
    name: '总氮变化(mg/L)',
    xData: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    yData: [0.8, 0.9, 0.85, 1.0, 0.95, 0.98],
    min: 0.5,
    max: 1.5,
  }
]);

// 更新图表函数
function updateChart() {
  if (!chartInstance.value) return;
  const data = chartData.value[activeIndex.value];
  const option = {
    legend: {
      data: [`${data.name}`],
      textStyle: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
      },
      right: 10,
      top: 0
    },
    xAxis: {
      type: 'category',
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)',
          type: 'dashed'
        }
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.3)'
        }
      },
      axisLabel: {
        color: '#fff',
        fontSize: 10
      },
      data: data.xData
    },
    yAxis: {
      min: data.min,
      max: data.max,
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)',
          type: 'dashed'
        }
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.3)'
        }
      },
      axisTick: {
        show: true,
        length: 4,
        lineStyle: {
          color: 'rgba(255,255,255,0.3)'
        }
      },
      axisLabel: {
        color: '#fff',
        fontSize: 10
      }
    },
    series: [{
      name: data.name,
      data: data.yData,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: {
        width: 3,
        color: '#36A9E0'
      },
      itemStyle: {
        color: '#36A9E0'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(54, 169, 224, 0.5)' },
          { offset: 1, color: 'rgba(54, 169, 224, 0.1)' }
        ])
      }
    }],
    grid: {
      left: '3%',
      right: '3%',
      bottom: '3%',
      top: '5%',
      containLabel: true
    }
  };
  
  chartInstance.value.setOption(option);
}

// 监听activeIndex变化
watch(activeIndex, (newIndex) => {
  updateChart();
});

// 修改初始化函数，添加DOM存在性检查和延迟初始化
function initChart() {
  const init = () => {
    if (waterTempChart.value && waterTempChart.value.offsetWidth > 0) {
      if (chartInstance.value) {
        chartInstance.value.dispose();
      }
      chartInstance.value = echarts.init(waterTempChart.value);
      updateChart();
    } else {
      setTimeout(init, 100);
    }
  };
  init();
}

onMounted(() => {
  // 添加延迟确保DOM完全渲染
  setTimeout(() => {
    initChart();
  }, 300);
});

// 确保在组件卸载时销毁实例
onUnmounted(() => {
  if (chartInstance.value) {
    chartInstance.value.dispose();
    chartInstance.value = null;
  }
});
</script>

<style scoped>
/* 确保图表容器可见且可定位 */
.water-temp-chart-container {
  position: relative;
  width: 400px;
  height: 113px;
  bottom: 265px;
  margin: 10px auto;
  z-index: 1;
}

.content-placeholder {
  position: relative;
  height: auto;
  bottom: 265px;
  left: 15px;
  width: 90%;
  height: auto;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 5px;
  z-index: 1;
}

.info-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 52px;
  width: 88px;
  padding: 2px;
  box-sizing: border-box;
  border: 1px solid transparent;
  transition: all 0.3s ease;
}

.first-line {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.info-image {
  width: 22px; 
  height: 22px;
  margin-right: 5px;
}

.info-title {
  color: white;
  font-size: 15px;
  font-weight: bold;
}

.number-style {
  font-family: 'Arial Black', sans-serif;
  background: linear-gradient(45deg, #93a3f3, #55e5f8);
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
  transform: skew(-5deg);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  font-size: 15px;
  text-align: center;
}

.unit {
  font-size: 15px;
  margin-left: 2px;
}

</style>