import { createLogger } from '@/services/log/logger.js';

const logger = createLogger('CameraManager');

export const cameraManager = (App) => {
    // 统一错误处理
    const handleError = (apiName, error) => {
        logger.error(`${apiName}失败:`, error);
    };

    // 参数校验
    const validateParams = (params, requiredFields) => {
        const missingFields = requiredFields.filter(field => !params[field]);
        if (missingFields.length > 0) {
            logger.error(`缺少必要参数: ${missingFields.join(', ')}`);
            return false;
        }
        return true;
    };

    // 统一API调用入口
    const callCameraAPI = async (apiName, params = {}, requiredFields = []) => {
        try {
            validateParams(params, requiredFields);
            let res;
            
            const cameraControl = App.CameraControl;
            switch (apiName) {
                case 'Info':
                    res = await cameraControl.GetCameraInfo();
                    break;
                case 'Move':
                    res = await cameraControl.Move(params);
                    break;
                case 'Rotate':
                    res = await cameraControl.Rotate(params);
                    break;
                case 'UpdateCamera':
                    res = await cameraControl.UpdateCamera(params);
                    break;
                case 'FlyTo': {
                    const { rotation = {}, ...rest } = params;
                    const normalizedRotation = {
                        pitch: Math.max(-90, Math.min(0, rotation.pitch || -30)),
                        yaw: ((rotation.yaw || 0) % 360 + 360) % 360 - 180
                    };
                    res = await cameraControl.FlyTo({ ...rest, rotation: normalizedRotation });
                    break;
                }
                case 'Stop':
                    res = await cameraControl.Stop(params);
                    break;
                case 'PlayRoam': {
                    const { roamEntity, state, ...options } = params;
                    res = await cameraControl.PlayRoam(roamEntity, state, options);
                    break;
                }
                case 'StopRoam':
                    res = await cameraControl.StopRoam();
                    break;
                case 'SetMode':
                    res = await App.Customize.RunCustomizeApi(params.mode?.toUpperCase());
                    break;
            }
            
            logger.debug(`${apiName}接口响应:`, res);
            return res;
        } catch (error) {
            handleError(apiName, error);
        }
    };

    // 相机操作集合
    return {
        // 路径漫游
        setCameraPathRoam: async (frames, options = {}) => {
            if (!Array.isArray(frames) || frames.length === 0) {
                logger.error('frames参数必须是包含至少一个路径点的数组');
            }
            
            try {
                const entityObj = new App.CameraRoam({ frames });
                await App.Scene.Add(entityObj);
                
                return callCameraAPI('PlayRoam', {
                    roamEntity: entityObj,
                    state: "start",
                    progressRatio: 0,
                    speedRatio: 1,
                    bReverse: false,
                    ...options
                }, ['roamEntity']);
            } catch (error) {
                handleError('setCameraPathRoam', error);
            }
        },
        
        // 停止漫游
        setCameraStopRoam: async () => {
            return callCameraAPI('StopRoam');
        },
        
        // 相机移动
        setCameraMovement: async (direction, velocity) => {
            return callCameraAPI('Move', { direction, velocity }, ['direction', 'velocity']);
        },
        
        // 相机旋转
        setCameraRotation: async (direction, velocity) => {
            return callCameraAPI('Rotate', { direction, velocity }, ['direction', 'velocity']);
        },
        
        // 相机位姿设置
        setCameraPose: async (location, rotation) => {
            return callCameraAPI('UpdateCamera', { location, rotation }, ['location', 'rotation']);
        },
        
        // 飞行到目标
        setCameraFlyTo: async (targetPosition, rotation, distance = 500, flyTime = 1) => {
            return callCameraAPI('FlyTo', { 
                targetPosition, 
                rotation, 
                distance, 
                flyTime 
            }, ['targetPosition']);
        },
        
        // 相机模式设置
        setCameraMode: async (mode) => {
            return callCameraAPI('SetMode', { mode }, ['mode']);
        },
        
        // 停止相机
        setCameraStop: async () => {
            return callCameraAPI('Stop');
        },
        
        // 获取相机信息
        getCameraInfo: async () => {
            const res = await callCameraAPI('Info');
            const { location, rotation } = res.result || {};
            logger.debug('相机位置:', location, '角度:', rotation);
            return { location, rotation };
        },
        
        // 场景环绕
        setSceneRotate: async (targetPosition, distance, flyTime, direction, velocity) => {
            try {
                if (!validateParams({ targetPosition, distance, flyTime }, 
                    ['targetPosition', 'distance', 'flyTime'])) {
                }
                
                const flyToRes = await callCameraAPI('FlyTo', {
                    targetPosition,
                    rotation: { pitch: -10.98, yaw: 81.24 },
                    distance,
                    flyTime
                });
         
                await new Promise(resolve => setTimeout(resolve, 1500));
                const aroundRes = await callCameraAPI('Rotate', { direction, velocity });
                return { flyToRes, aroundRes };
            } catch (error) {
                handleError('setSceneRotate', error);
            }
        }
    };
};