import { ref } from 'vue';
import { createLogger } from '@/services/log/logger.js';

export const useFlowAlgorithmManager = (App) => {
  // 创建日志记录器实例
  const logger = createLogger('FlowAlgorithmManager');
  // 响应式状态
  const flowAlgorithmInstance = ref(null);

  // 创建材质
  const createMaterial = async (config) => {
    try {
      const res = await App.WIM.Flood.CreateMaterial({
        ...config,
        mId: config.mId || 'default_material',
        flowMatStyle: config.flowMatStyle || 0
      });

      if (!res?.success || !res.result?.object) {
        logger.error(`材质创建失败: ${res?.message || '未知错误'}`);
      }
      return res.result.object;
    } catch (error) {
      logger.error('[Flow] 材质创建异常:', error);
    }
  };

  // 创建算法
  const createAlgorithm = async (fileConfig, dataConfig) => {
    try {
      const res = await App.WIM.Flood.CreateAlgorithm({
        algorithmType: 'Flow',
        customId: 'flow_algorithm',
        file: fileConfig,
        dataConfig
      });

      if (!res?.success || !res.result?.object) {
        logger.error(`算法初始化失败: ${res?.message || '未知错误'}`);
      }
      
      flowAlgorithmInstance.value = res.result.object;
      return flowAlgorithmInstance.value;
    } catch (error) {
      logger.error('[Flow] 算法初始化异常:', error);
      flowAlgorithmInstance.value = null;
    }
  };

  // 获取实例
  const getInstance = () => 
    flowAlgorithmInstance.value?.eid ? flowAlgorithmInstance.value : null;

  // 清空实例
  const clear = () => {
    flowAlgorithmInstance.value = null;
  };

  return {
    createMaterial,
    createAlgorithm,
    getInstance,
    clear
  };
};