import { ref } from 'vue';
import { createLogger } from '@/services/log/logger.js';

const heatMapInstance = ref(null);
const heatMapAlgorithm = ref(null);

export const useHeatMapManager = (App) => {
  // 创建日志记录器实例
  const logger = createLogger('HeatMapManager');
  
  // 创建材质
  const createMaterial = async (config) => {
    if (heatMapInstance.value) {
      logger.debug('[HeatMap] 使用已有热力材质实例');
      return heatMapInstance.value;
    }

    try {
      const res = await App.WIM.Flood.CreateMaterial({
        ...config
      });

      if (!res?.success || !res.result?.object) {
        logger.error(`材质创建失败: ${res?.message || '未知错误'}`);
      }
      heatMapInstance.value = res.result.object;
      logger.debug("创建热力材质响应:", heatMapInstance.value);
      return heatMapInstance.value;
    } catch (error) {
      logger.error('[HeatMap] 材质创建异常:', error);
    }
  };

  // 创建算法
  const createAlgorithm = async (fileConfig, dataConfig) => {
    try {
      const res = await App.WIM.Flood.CreateAlgorithm({
        algorithmType: 'Heatmap',
        customId: 'heatmap_algorithm',
        file: fileConfig,
        data: dataConfig
      });

      if (!res?.success || !res.result?.object) {
        logger.error(`算法初始化失败: ${res?.message || '未知错误'}`);
      }
      
      heatMapAlgorithm.value = res.result.object;
      return heatMapAlgorithm.value;
    } catch (error) {
      logger.error('[HeatMap] 算法初始化异常:', error);
      heatMapAlgorithm.value = null;
    }
  };

  // 更新材质
  const update = async (config) => {
    try {
      logger.debug("更新热力材质实例:", heatMapInstance.value);
      if (!heatMapInstance.value) {
        logger.error('[HeatMap] 热力材质实例未初始化');
        return;
      }
      const res = await heatMapInstance.value.UpdateMaterial({
        ...config
      });
      logger.debug("[HeatMap] 热力材质更新响应:", res);
      if (!res.success) {
        logger.error(`[HeatMap] 热力材质更新失败: ${res || '未知错误'}`);
      }
      return res.result.object;
    } catch (error) {
      logger.error('[HeatMap] 热力材质更新异常:', error);
    }
  };

  // 获取实例
  const getInstance = () => 
    heatMapInstance.value?.eid ? heatMapInstance.value : null;

  // 清空实例
  const clear = () => {
    heatMapInstance.value = null;
  };

  return {
    createMaterial,
    createAlgorithm,
    update,
    getInstance,
    clear
  };
};