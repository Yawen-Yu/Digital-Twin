import { createLogger } from '@/services/log/logger.js';

export const useAnimationService = (App) => {
  // 创建日志记录器实例
  const logger = createLogger('WaterDamAnimation');
  
  // 创建路径
  const createPath = async (pathCoordinates) => {
    const path = new App.Path({
      polyline: { coordinates: pathCoordinates },
      pathStyle: {
        type: "arrow",
        width: 20,
        color: "a54cffff",
        passColor: "c9ff23ff"
      },
      bVisible: false
    });

    const { success } = await App.Scene.Add(path);
    if (!success) {
      logger.error('路径添加失败');
      return;
    }
    return path;
  };

  // 检查路径是否为上升趋势
  const isZIncreasing = (pathCoordinates) => {
    for (let i = 1; i < pathCoordinates.length; i++) {
      if (pathCoordinates[i][2] <= pathCoordinates[i - 1][2]) return false;
    }
    return true;
  };

  const moveDamAnimation = async (modelEids, pathCoordinates, moveTime = 10) => {
    try {
      const eids = Array.isArray(modelEids) ? modelEids : [modelEids];
      const res = await App.Scene.GetByEids(eids);
      if (!res.result.length) {
        logger.error('未找到指定模型');
        return;
      }

      const model = res.result[0];
      const path = await createPath(pathCoordinates);
      const increasing = isZIncreasing(pathCoordinates);

      const moveObj = new App.Bound({
        moving: model,
        path: path,
        boundStyle: {
          time: moveTime,
          bLoop: false,
          bReverse: false,
          state: "play"
        },
        rotator: increasing ? {
          pitch: -90,
          yaw: -24.06,
          roll: 0
        } : {
          pitch: -90,
          yaw: -204.06,
          roll: 180
        },
        offset: { left: 0, forward: 0, up: 0 }
      });

      await App.Scene.Add(moveObj);
      return { model, moveObj, path };
    } catch (error) {
      logger.error('动画移动异常:', error);
      return;
    }
  };

  const moveWaterLevel = async (oldHeight, newHeight, moveTime = 10) => {
    const eids = ["-9147655094490955688"];
    logger.debug('开始升降水位', oldHeight, newHeight, moveTime);

    const res = await App.Scene.GetByEids(eids);
    if (!res.result.length) {
      logger.error('未找到指定模型');
      return;
    }

    const model = res.result[0];
    const oldLocation = [111.48983650979554,30.501014507421548,oldHeight];
    const newLocation = [111.48983650979554,30.501014507421548,newHeight];
    const pathCoordinates = [oldLocation, newLocation];
    const path = await createPath(pathCoordinates);
    const increasing = isZIncreasing(pathCoordinates);

    const moveObj = new App.Bound({
      moving: model,
      path: path,
      boundStyle: {
        time: moveTime,
        bLoop: false,
        bReverse: false,
        state: "play"
      },
      rotator: increasing ? {
        pitch: -90,
        yaw: 0,
        roll: 0
      } : {
        pitch: -90,
        yaw: -180,
        roll: 180
      },
      offset: { left: 0, forward: 0, up: 0 }
    });
    
    await App.Scene.Add(moveObj);
    return { model, moveObj, path };
  };

  return {
    moveDamAnimation,
    moveWaterLevel
  };
};