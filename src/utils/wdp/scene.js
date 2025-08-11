import { createLogger } from '@/services/log/logger.js';

export const useSceneManager = (App) => {
  // 创建日志记录器实例
  const logger = createLogger('SceneManager');

  const create = async (dataPath, guid = '') => {
    try {
      const requestData = {
        apiClassName: "WdpSceneAPI",
        apiFuncName: "CreateEntities",
        args: {
          guid,
          createEntityParams: [{
            EntityType: "AesEarthEntity",
            AesEarthEntityAtom: { earthData: dataPath }
          }]
        }
      };
      
      const res = await App.Customize.RunCustomizeApi(requestData);
      logger.debug('[Scene] 实体创建结果:', res);
      
      if (!res?.success || !res.result?.object) {
        logger.error(`场景创建失败: ${res?.message || '未知错误'}`);
        return;
      }
      return res.result.object;
    } catch (error) {
      logger.error('[Scene] 创建异常:', error);
    }
  };

  const update = async (dataPath, eid, guid = '') => {
    try {
      const requestData = {
        apiClassName: "WdpSceneAPI",
        apiFuncName: "UpdateEntities",
        args: {
          guid,
          eidToNewEntityParams: {
            [eid]: {
              AesEarthEntityAtom: { earthData: dataPath }
            }
          }
        }
      };

      const res = await App.Customize.RunCustomizeApi(requestData);
      logger.debug('[Scene] 实体更新结果:', res);

      if (!res?.success) {
        logger.error(`场景更新失败: ${res?.message || '未知错误'}`);
        return;
      }
      return res.result;
    } catch (error) {
      logger.error('[Scene] 更新异常:', error);
    }
  };

  const clear = async (eids) => {
    try {
      logger.debug('[Scene] 清理实体:', eids);
      const res = await App.Scene.ClearByEids(eids);
      logger.debug('[Scene] 清理结果:', res);
      return res;
    } catch (error) {
      logger.error('[Scene] 清理异常:', error);
    }
  };

  return {
    create,
    update,
    clear
  };
};