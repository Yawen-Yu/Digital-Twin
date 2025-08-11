import { createLogger } from '../../services/log/logger.js';

const logger = createLogger('EffectsManager');

export const createEffectManager = (App) => {
    // 使用 Map 存储所有特效 (eid -> effect 实例)
    const effects = new Map();

    return {
        async createEffect(options) {
            // 参数校验和默认值处理
            logger.debug(`创建特效参数:`, options);
            const effectObj = await new App.Effects({
                location: options.location,
                rotator: options.rotator,
                scale3d: options.scale3d,
                bVisible: options.bVisible,
                speed: options.speed,
                seedId: options.seedId
            });
            return effectObj;
        },

        async updateEffect(eid, options, config) {
             if (!effects.has(eid)) {
              logger.error(`移除特效失败: eid ${eid} 不存在`);
              return false;
            }
            try {
              const effect = effects.get(eid);
              const updateData = {
                    location: options.location || effect.location,
                    rotator: options.rotator || effect.rotator,
                    scale3d: options.scale3d || effect.scale3d,
                    speed: options.speed || effect.speed,
                    bVisible: options.bVisible !== undefined ? options.bVisible : effect.bVisible
              };
              const res = await effect.Update(updateData, config);
              return res.success;
            } catch (error) {
              logger.error(`更新特效时出错:`, error);
              return false;
            }
        },

        async addEffect(effect, config) {
            try {
                const res = await App.Scene.Add(effect, config);
                const eid = res.result?.object?.eid;          
                if (!eid) {
                    logger.error("添加特效失败：未获取到有效 eid");
                    return null;
                }
                effects.set(eid, effect);
                return eid;
            } catch (error) {
                logger.error("添加特效时出错:", error);
                return null;
            }
        },

        async removeEffect(eid) {
            if (!effects.has(eid)) {
                logger.error(`移除特效失败: eid ${eid} 不存在`);
                return false;
            }
            try {
                const effect = effects.get(eid);
                const res = await effect.Delete();
                if (res.success) {
                    effects.delete(eid);
                    logger.debug(`特效已移除 eid: ${eid}`);
                    return true;
                }
            } catch (error) {
                logger.error(`移除特效 ${eid} 时出错:`, error);
            }
            return false;
        },

        async setEffectVisibility(eid, visible) {
            if (!effects.has(eid)) {
                logger.error(`设置可见性失败: eid ${eid} 不存在`);
                return false;
            }
            try {
                const effect = effects.get(eid);
                const res = await effect.SetVisible(visible);
                logger.debug(`特效可见性设置 eid:${eid} visible:${visible}`);
                return res;
            } catch (error) {
                logger.error(`设置特效可见性时出错:`, error);
                return false;
            }
        },

        async clearAllEffects() {
            const results = await Promise.allSettled(
                [...effects.keys()].map(eid => this.removeEffect(eid))
            );
            
            const successCount = results.filter(r => r.status === 'fulfilled' && r.value).length;
            logger.info(`已移除 ${successCount}/${effects.size} 个特效`);
            return successCount;
        },

        getAllEffectIds() {
            return Array.from(effects.keys());
        },

        getEffect(eid) {
            return effects.get(eid) || null;
        }
    };
};