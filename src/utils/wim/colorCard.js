import { ref } from 'vue';
import { createLogger } from '@/services/log/logger.js';

const colorCardInstance = ref(null);

export const useColorCardManager = (App) => {
  // 创建日志记录器实例
  const logger = createLogger('ColorCardManager');
  
  // 创建色卡
  const create = async (config) => {
    if (colorCardInstance.value) {
      logger.debug('[ColorCard] 使用已有色卡实例');
      return colorCardInstance.value;
    }

    try {
      const res = await App.WIM.CustomColorCard.CreateCard({
        ...config
      });

      if (!res?.success || !res.result?.object) {
        logger.error(`色卡创建失败: ${res?.message || '未知错误'}`);
        return;
      }
      colorCardInstance.value = res.result.object;
      logger.debug("创建色卡响应:", colorCardInstance.value);
      return colorCardInstance.value;
    } catch (error) {
      logger.error('[ColorCard] 创建异常:', error);
    }
  };

  // 更新色卡
  const update = async (config) => {
    try {
      logger.debug("更新色卡实例:", colorCardInstance.value);
      const res = await colorCardInstance.value.UpdateCard({
        ...config
      });
      logger.debug("[ColorCard] 色卡更新响应:", res);
      if (!res?.success) {
        logger.error(`色卡更新失败: ${res?.message || '未知错误'}`);
        return;
      }
      return res.result;
    } catch (error) {
      logger.error('[ColorCard] 更新异常:', error);
    }
  };

  // 获取实例
  const getInstance = () => 
    colorCardInstance.value?.eid ? colorCardInstance.value : null;

  // 清空实例
  const clear = () => {
    colorCardInstance.value = null;
  };

  return {
    create,
    update,
    getInstance,
    clear
  };
};