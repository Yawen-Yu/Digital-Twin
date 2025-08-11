import { ref } from 'vue';
import { createLogger } from '@/services/log/logger.js';

const logger = createLogger('FloodAlgorithmManager');

export const useFloodAlgorithmManager = (App) => {
  const floodAlgorithmInstance = ref(null);
  const create = async (config, fileConfig, dataConfig) => {
    try {
      const res = await App.WIM.Flood.CreateAlgorithm({
        algorithmType: config.algorithmType || 'FloodForShp',
        customId: config.customId || 'default_id',
        file: fileConfig,
        data: dataConfig
      });

      if (!res?.success) {
        logger.error(`淹没算法初始化失败: ${ res || '未知错误'}`);
      }

      if (!res.result?.object) {
        logger.error("淹没算法实例创建成功但返回无效对象");
      }
      
      floodAlgorithmInstance.value = res.result.object;
      return floodAlgorithmInstance.value;
    } catch (error) {
      logger.error('淹没算法初始化失败:', error);
      floodAlgorithmInstance.value = null;
    }
  };

  const run = async (algorithm, heatMapMaterial, colorCard, runtimeConfig) => {
    try {
      let colorPointEid = null;
      if (!heatMapMaterial?.eid) {
        logger.error("无效的热力材质对象");
        return false;
      }
      
      if (!colorCard?.eid) {
        colorPointEid = null;
      } else { 
        colorPointEid = colorCard.eid;
      }
      
      const res = await algorithm.RunAlgorithm({
        offset: runtimeConfig.offset || [0, 0, 20],
        scale: runtimeConfig.scale || [1, 1],
        rotation: runtimeConfig.rotation || 0,
        materialEId: heatMapMaterial.eid,
        colorPointEId: colorPointEid,
        index: runtimeConfig.index || 1,
        minIndex: runtimeConfig.minIndex || 0,
        maxIndex: runtimeConfig.maxIndex || 0,
        speed: runtimeConfig.speed || 2,
        status: true,
        reset: false
      });

      if (!res.success) {
        logger.error(`淹没算法执行失败: ${res.message || '未知错误'}`);
        return false;
      }
      
      logger.debug('淹没算法执行成功:', res);
      return true;
    } catch (error) {
      logger.error('淹没算法执行失败:', error);
      return false;
    }
  };

  const deleteAlgorithm = async (algorithm) => {
    try {
      if (!algorithm?.DeleteAlgorithm) return false;

      const res = await algorithm.DeleteAlgorithm({ force: true });
      
      if (res?.success) {
        if (algorithm === floodAlgorithmInstance.value) {
          floodAlgorithmInstance.value = null;
        }
      } else {
        logger.warn(`算法删除失败: ${res.message || '未知错误'}`);
      }
      
      return !!res?.success;
    } catch (error) {
      logger.error('算法删除异常:', error);
      return false;
    }
  };

  // 获取实例
  const getInstance = () => 
    floodAlgorithmInstance.value?.eid ? floodAlgorithmInstance.value : null;

  // 强制清除
  const clear = () => {
    if (floodAlgorithmInstance.value) {
      logger.warn("强制清除算法实例，建议使用delete方法进行正确清理");
    }
    floodAlgorithmInstance.value = null;
  };

  return {
    create,
    run,
    delete: deleteAlgorithm,
    getInstance,
    clear
  };
};