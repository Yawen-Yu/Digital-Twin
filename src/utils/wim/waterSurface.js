import { ref } from 'vue';
import { createLogger } from '@/services/log/logger.js';

export const useWaterSurfaceManager = (App) => {
  // 创建日志记录器实例
  const logger = createLogger('WaterSurfaceManager');
  
  // 响应式状态
  const waterSurfaceInstance = ref(null);
  const waterSurfaceMaterial = ref(null);

  // 创建材质
  const createMaterial = async (config) => {
    try {
      const res = await App.WIM.Flood.CreateMaterial({
        ...config,
        mId: config.mId || 'default_water_material',
        waterMatIndex: config.waterMatIndex || 1
      });

      if (!res?.success || !res.result?.object) {
        logger.error(`材质创建失败: ${res?.message || '未知错误'}`);
        return;
      }
      
      waterSurfaceMaterial.value = res.result.object;
      return waterSurfaceMaterial.value;
    } catch (error) {
      logger.error('[WaterSurface] 材质创建异常:', error);
      return;
    }
  };

  // 创建算法
  const createAlgorithm = async (fileConfig, dataConfig) => {
    try {
      const res = await App.WIM.Flood.CreateAlgorithm({
        algorithmType: 'WaterSurface',
        customId: 'water_surface_algorithm',
        file: fileConfig,
        data: dataConfig
      });

      if (!res?.success || !res.result?.object) {
        logger.error(`算法初始化失败: ${res?.message || '未知错误'}`);
        return;
      }
      
      waterSurfaceInstance.value = res.result.object;
      return waterSurfaceInstance.value;
    } catch (error) {
      logger.error('[WaterSurface] 算法初始化异常:', error);
      waterSurfaceInstance.value = null;
    }
  };

  // 获取实例
  const getInstance = () => 
    waterSurfaceInstance.value?.eid ? waterSurfaceInstance.value : null;

  // 清空实例
  const clear = () => {
    waterSurfaceInstance.value = null;
  };

  return {
    createMaterial,
    createAlgorithm,
    getInstance,
    clear
  };
};