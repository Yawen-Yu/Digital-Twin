import { defineStore } from 'pinia';
import floodDataConfig from '@/configs/floodDataConfig.json';

// 定义类型
interface AlgorithmConfig {
  algorithmType: string;
  customId: string;
}

interface FileConfig {
  tifURL: string;
  shpURL: string;
  shxURL: string;
  prjURL: string;
  dbfURL: string;
  override: boolean;
}

interface Anchor {
  name: string;
  position: number;
  weight: number;
  color: number[];
}

interface ColorCardConfig {
  name: string;
  customId: string;
  color: number[][];
  anchor: Anchor[];
}

interface HeatMapConfig {
  mId: string;
  matBlur: number;
  dataMax: number;
  dataMin: number;
  opacity: number;
  heatMapMatIndex: number;
}

interface WaterSurfaceConfig {
  mId: string;
  customId: string;
  waterMatIndex: number;
  matBlur: number;
  GlobalWaveRotate: number;
  WaveIntensity: number;
  FoamMaskIntensity: number;
}

interface RuntimeConfig {
  offset: number[];
  scale: number[];
  rotation: number;
  minIndex: number;
  maxIndex: number;
  speed: number;
}

interface FloodState {
  algorithmInstance: any;
  algorithmConfig: AlgorithmConfig;
  fileConfig: FileConfig;
  dataConfig: typeof floodDataConfig;
  heatMapConfig: HeatMapConfig;
  colorCardConfig: ColorCardConfig;
  waterSurfaceConfig: WaterSurfaceConfig;
  runtimeConfig: RuntimeConfig;
}

export const useFloodStore = defineStore('floodConfig', {
  state: (): FloodState => ({
    algorithmInstance: null,
    algorithmConfig: { 
      algorithmType: 'FloodForShp',
      customId: 'test01' 
    },
    fileConfig: {
      tifURL: 'http://51world-cdn.oss-cn-shanghai.aliyuncs.com/hubei/DEM.tif',
      shpURL: 'http://51world-cdn.oss-cn-shanghai.aliyuncs.com/hubei/Grid.shp',
      shxURL: 'http://51world-cdn.oss-cn-shanghai.aliyuncs.com/hubei/Grid.shx',
      prjURL: 'http://51world-cdn.oss-cn-shanghai.aliyuncs.com/hubei/Grid.prj',
      dbfURL: 'http://51world-cdn.oss-cn-shanghai.aliyuncs.com/hubei/Grid.dbf',
      override: true
    },
    dataConfig: floodDataConfig,
    heatMapConfig: {
      mId: 'testM2',
      matBlur: 0.004,
      dataMax: 10,
      dataMin: 0.1,
      opacity: 0.8,
      heatMapMatIndex: 0
    },
    colorCardConfig:{
      name: 'ColorCard',
      customId: '',
      color: [[30, 123, 255], [240, 26, 27]],
      anchor: [
        { name: 'test1', position: 0.167, weight: 0.5, color: [16, 255, 187] },
        { name: 'test2', position: 0.33, weight: 0.5, color: [82, 251, 29] },
        { name: 'test3', position: 0.5, weight: 0.5, color: [243, 251, 9] },
        { name: 'test4', position: 0.67, weight: 0.5, color: [255, 215, 13] },
        { name: 'test5', position: 0.83, weight: 0.5, color: [255, 113, 32] }
      ]
    },
    waterSurfaceConfig:{
      mId: 'testM1',
      customId: '', 
      waterMatIndex: 1,
      matBlur: 0.004,
      GlobalWaveRotate: 180,
      WaveIntensity: 1,
      FoamMaskIntensity: 1
    },
    runtimeConfig: {
      offset: [0, 0, 0],
      scale: [1, 1],
      rotation: 0,
      minIndex: 0,
      maxIndex: 0,
      speed: 1,
    }
  }),
  actions: {
    updateRuntimeConfig(settings: Partial<RuntimeConfig>) {
      this.runtimeConfig = {...this.runtimeConfig, ...settings };
    },

    updateColorCardConfig(settings: Partial<ColorCardConfig>) {
      this.colorCardConfig = { ...this.colorCardConfig, ...settings };
    },
    
    updateHeatMapConfig(settings: Partial<HeatMapConfig>) {
      this.heatMapConfig = { ...this.heatMapConfig, ...settings };
    }
  }
});