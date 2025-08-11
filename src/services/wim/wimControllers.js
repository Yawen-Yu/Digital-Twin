import { useAnimationService } from '@/utils/wim/waterDam';
import { useWaterDamStore, DEFAULT_ELEVATION } from '@/store/waterDamStore';
import { useColorCardManager } from '@/utils/wim/colorCard';
import { useFloodAlgorithmManager } from '@/utils/wim/flood';
import { useHeatMapManager } from '@/utils/wim/heatMap';
import { useWaterSurfaceManager } from '@/utils/wim/waterSurface'
import { createLogger } from '@/services/log/logger.js';

const logger = createLogger('WIM控制器');

// 高阶错误处理函数
const withErrorHandling = (fn, actionName) => async (...args) => {
  try {
    return await fn(...args);
  } catch (error) {
    logger.error(`${actionName}失败:`, error);
  }
};

export const wimControllers = (app) => {
  const colorCardControl = useColorCardManager(app);
  const heatMapControl = useHeatMapManager(app);
  const waterSurfaceControl = useWaterSurfaceManager(app);
  const floodAlgorithmControl = useFloodAlgorithmManager(app);
  const damControl = useAnimationService(app);
  // 算法操作映射表
  const algorithmOperations = {
    create: {
      2: (params) => createFlood(params),
    },
    run: {
      0: (params) => damSimulation(params),
      2: (params) => runFlood(params),
    },
    delete: {
      2: () => deleteFlood(),
    }
  };

  // 统一算法执行器
  const executeAlgorithmOperation = async (operationType, algorithmId, params) => {
    const operation = algorithmOperations[operationType]?.[algorithmId];
    logger.debug(`执行${operationType}算法 ID: ${algorithmId}，参数:`, params);
    return operation(params);
  };

  // 水坝控制
  const damSimulation = withErrorHandling(async (params) => {
    const { dam_id, heightChange, move_time } = params;
    const damStore = useWaterDamStore();
    const targetDam = damStore.getDamState(dam_id);
    const height = targetDam.defaultHeight + heightChange;
    const oldLocation = [...targetDam.currentLocation];
    const newHeight = Math.max(DEFAULT_ELEVATION, Math.min(DEFAULT_ELEVATION + 2, height));
    const newLocation = [oldLocation[0], oldLocation[1], newHeight];
    const damEid = damStore.dams[dam_id]?.eid || '';
    
    logger.debug(`移动水坝 ${dam_id} 从 ${oldLocation} 到 ${newLocation}，耗时 ${move_time}ms`);
    await damControl.moveDamAnimation(
      [damEid],
      [oldLocation, newLocation],
      move_time
    );
    
    damStore.updateDamPosition(dam_id, newLocation);
    logger.info(`水坝 ${dam_id} 位置更新成功`);
  }, '水坝控制');

  // 创建淹没算法
  const createFlood = withErrorHandling(async (params) => {
    // 使用解构赋值提升可读性
    const { 
      algorithmConfig, 
      fileConfig, 
      dataConfig, 
      heatMapConfig, 
      colorCardConfig, 
      waterSurfaceConfig 
    } = params.value;

    // 创建水面材质
    const waterSurfaceMaterial = await waterSurfaceControl.createMaterial(waterSurfaceConfig);
    logger.debug('水面材质创建完成');

    // 创建色卡实例
    const colorcard = await colorCardControl.create(colorCardConfig);
    logger.debug('色卡实例创建完成');

    // 创建热力图层材质
    const heatMapMaterial = await heatMapControl.createMaterial(heatMapConfig);
    logger.debug('热力图层材质创建完成');
    
    // 创建洪水算法实例
    const floodAlgorithm = await floodAlgorithmControl.create(
      algorithmConfig,
      fileConfig,
      dataConfig
    );
    logger.info('淹没算法创建完成');

    // 返回结构化结果
    return {
      colorcard,
      heatMapMaterial,
      waterSurfaceMaterial,
      floodAlgorithm,
    };
  }, '创建淹没算法流程');

  // 运行淹没算法
  const runFlood = withErrorHandling(async (params) => {
     const {
      floodAlgorithm,
      colorcard,
      heatMapMaterial,
      runtimeConfig
    } = params;
    
    await floodAlgorithmControl.run(
      floodAlgorithm,
      heatMapMaterial,
      colorcard,
      runtimeConfig
    );
    logger.info('淹没算法运行完成');
  }, '运行淹没热力算法流程');

  // 删除淹没算法
  const deleteFlood = withErrorHandling(async () => {
    const instance = floodAlgorithmControl.getInstance();
    if (instance) {
      await floodAlgorithmControl.delete(instance);
      logger.info('淹没算法已成功清除');
    } else {
      logger.warn('尝试删除不存在的淹没算法实例');
    }
  }, '淹没算法清除');

  // 公开暴露接口
  return {
    runAlgorithm: async ( algorithmId, params ) => {
      try {
        const result = await executeAlgorithmOperation('run', algorithmId, params);
        logger.info(`算法${algorithmId}运行成功`);
        return { success: true, data: result };
      } catch (error) {
        logger.error(`算法${algorithmId}运行失败:`, error);
        return { success: false, error: error.message };
      }
    },

    createAlgorithm: async ( algorithmId, params ) => {
      try {
        const result = await executeAlgorithmOperation('create', algorithmId, params);
        logger.info(`算法${algorithmId}创建成功`);
        return { success: true, data: result };
      } catch (error) {
        logger.error(`算法${algorithmId}创建失败:`, error);
        return { success: false, error: error.message };
      }
    },
    
    deleteAlgorithm: async (algorithmId) => {
      try {
        const result = await executeAlgorithmOperation('delete', algorithmId);
        logger.info(`算法${algorithmId}删除成功`);
        return { success: true, data: result };
      } catch (error) {
        logger.error(`算法${algorithmId}删除失败:`, error);
        return { success: false, error: error.message };
      }
    }
  };
};