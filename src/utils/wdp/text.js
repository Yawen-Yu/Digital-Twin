import { createLogger } from '@/services/log/logger.js';

export const text = (App) => {
    // 创建日志记录器实例
    const logger = createLogger('TextManager');
    const text3dCache = new Map();
    
    const validateTextConfig = (config) => {
        if (!config.location) {
            logger.error('缺少location参数');
            return false;
        }
        if (!config.text3DStyle || !config.text3DStyle.text) {
            logger.error('缺少text3DStyle.text参数');
            return false;
        }
        if (!config.cacheName) {
            logger.error('缺少cacheName参数');
            return false;
        }
        return true;
    };

    return {
        createText3D: async (config) => {
            try {
                if (!validateTextConfig(config)) {
                    return;
                }
                
                const text3d = new App.Text3D({
                    location: config.location,
                    rotator: config.rotator,
                    scale3d: config.scale3d,
                    text3DStyle: {
                        text: config.text3DStyle.text,
                        color: config.text3DStyle.color,
                        type: config.text3DStyle.type,
                        outline: config.text3DStyle.outline,
                        portrait: config.text3DStyle.portrait,
                        space: config.text3DStyle.space
                    },
                    entityName: config.entityName,
                    customId: config.customId,
                    customData: config.customData
                });
                const res = await App.Scene.Add(text3d, {
                    calculateCoordZ: {
                        coordZRef: config.calculateCoordZ?.coordZRef,
                        coordZOffset: config.calculateCoordZ?.coordZOffset
                    }
                });

                text3dCache.set(config.cacheName, text3d);
                return res;
            } catch (error) {
                logger.error('文本创建失败:', error);
            }
        },

        updateText3D: async (config) => {
            try {
                if (!text3dCache.has(config.cacheName)) {
                    logger.error('未找到缓存的Text3D实例');
                    return;
                }
                if (!config.text3DStyle || !config.text3DStyle.text) {
                    logger.error('缺少text3DStyle.text参数');
                    return;
                }

                const instance = text3dCache.get(config.cacheName);
                const res = await instance.Update({
                    location: config.location,
                    rotator: config.rotator,
                    scale3d: config.scale3d,
                    text3DStyle: {
                        text: config.text3DStyle.text,
                        color: config.text3DStyle.color,
                        type: config.text3DStyle.type,
                        outline: config.text3DStyle.outline,
                        portrait: config.text3DStyle.portrait,
                        space: config.text3DStyle.space
                    }
                }, {
                    calculateCoordZ: {
                        coordZRef: config.calculateCoordZ?.coordZRef,
                        coordZOffset: config.calculateCoordZ?.coordZOffset
                    }
                });

                logger.debug('文本更新响应:', res);
                return res;
            } catch (error) {
                logger.error('文本更新失败:', error);
            }
        }
    };
};