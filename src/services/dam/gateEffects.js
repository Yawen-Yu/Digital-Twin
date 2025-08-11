import { ref } from 'vue';
import { createEffectManager } from '@/utils/wdp/effects.js';
import { useWaterDamStore } from '@/store/waterDamStore';
import { createLogger } from '@/services/log/logger.js';

const logger = createLogger('GateEffects');

// 缓动函数集合
const easingFunctions = {
  easeOutQuad: t => t * (2 - t)
};

// 闸门配置
const WATER_CONFIGS = [
  { 
    location: [111.49518989088948, 30.491471553985708, 96.46605115095808],
    rotator: { pitch: -3.1110490268979176, yaw: 64.10633674932494, roll: 1.5091279974988088 },
    scale3d: [1, 0, 1],
    bVisible: true,
    speed: 1,
    seedId: "eae1de3c46e9ce3d2f89989296f0cdda"
  },
  { 
    location: [111.49523486144302, 30.491485192919882, 96.55602707961648],
    rotator: { pitch: -3.1110490268979207, yaw: 64.10633674932501, roll: 1.50912799749881 },
    scale3d: [1, 0, 1],
    bVisible: true,
    speed: 1,
    seedId: "eae1de3c46e9ce3d2f89989296f0cdda"
  },
  { 
    location: [111.49528215700958, 30.491504193547563, 96.68193451971422],
    rotator: { pitch: -3.1110490268979207, yaw: 64.10633674932501, roll: 1.50912799749881 },
    scale3d: [1, 0, 1],
    bVisible: true,
    speed: 1,
    seedId: "eae1de3c46e9ce3d2f89989296f0cdda"
  }
];

export const gateEffects = (App) => {
  const damStore = useWaterDamStore();
  const effectManager = createEffectManager(App);
  
  // 统一状态管理
  const gateStates = ref(Array(3).fill().map(() => ({
    effectId: null,
    timer: null,
    scaleTimer: null,
    currentScale: 0,
    config: null
  })));

  // 创建特效
  const createEffectForGate = async (gateIndex) => {
    logger.debug(`开始创建闸门${gateIndex + 1}特效`, { timestamp: Date.now() });
    if (gateIndex < 0 || gateIndex > 2) return null;
    
    const state = gateStates.value[gateIndex];
    clearTimeout(state.scaleTimer);
    if (state.effectId !== null) {
      try {
        await effectManager.removeEffect(state.effectId);
      } catch (error) {
        logger.error(`移除旧特效失败:`, error);
      }
    }
    
    try {
      const config = WATER_CONFIGS[gateIndex];
      const effect = await effectManager.createEffect(config);
      const addOptions = { calculateCoordZ: { coordZRef: "altitude", coordZOffset: 96 }};
      const eid = await effectManager.addEffect(effect, addOptions);
      
      state.effectId = eid;
      state.currentScale = 0;
      state.config = config;
      
      logger.debug(`闸门${gateIndex + 1}#特效创建成功，eid: ${eid}`);
      
      // 获取并处理流量
      const damState = damStore.getDamState(gateIndex + 1);
      if (damState) {
        handleFlowChange(gateIndex, damState.flowRate);
      } else {
        logger.error(`获取闸门${gateIndex + 1}状态失败`);
      }
      
      return eid;
    } catch (error) {
     logger.error(`特效创建失败[闸门${gateIndex + 1}]`, error);
      state.effectId = null;
      state.currentScale = 0;
    }
  }
  
  const animateScaling = async (gateIndex, targetScale, options) => {
    logger.debug(`启动缩放动画[闸门${gateIndex + 1}]`, {
      targetScale,
      duration: options.duration
    });
    const state = gateStates.value[gateIndex];
    if (!state.effectId) return;
    
    const { 
      duration = options.duration, 
      easing = 'easeOutQuad', 
      onComplete 
    } = options;
    
    clearTimeout(state.scaleTimer);
    
    const startScale = state.currentScale;
    const startTime = Date.now();
    let lastUpdate = startTime;
    
    const update = async () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easingFunctions[easing](progress);
      const currentScale = startScale + (targetScale - startScale) * easedProgress;
      
      try {
        await effectManager.updateEffect(state.effectId, { 
          scale3d: [1, currentScale, 1] 
        });
        state.currentScale = currentScale;
      } catch (error) {
        logger.error(`缩放更新失败:`, error);
      }
      
      if (progress < 1) {
        const delta = now - lastUpdate;
        lastUpdate = now;
        state.scaleTimer = setTimeout(update, Math.max(15, 50 - delta));
      } else if (onComplete) {
        onComplete();
      }
    };
    logger.debug("开始模拟水花粒子动画")
    state.scaleTimer = setTimeout(update, 0);
  };

  // 流量变化处理
  const handleFlowChange = async (gateIndex, flowRate) => {
    const state = gateStates.value[gateIndex];
    const targetScale = flowRate / 150;
    
    // 无特效时创建
    if (!state.effectId && flowRate > 0) {
      await createEffectForGate(gateIndex);
      return;
    }
    
    if (flowRate <= 0) {
      // 零流量处理
      animateScaling(gateIndex, 0, {
        duration: 9000,
        onComplete: () => updateEffectVisibility(gateIndex, false)
      });
    } else {
      // 正流量处理
      await updateEffectVisibility(gateIndex, true);
      animateScaling(gateIndex, targetScale, {
        duration: 9000
      });
    }
  };

  // 更新特效可见性
  const updateEffectVisibility = async (gateIndex, visibility) => {
    const state = gateStates.value[gateIndex];
    if (!state.effectId) return;
    
    try {
      await effectManager.setEffectVisibility(state.effectId, visibility);
      logger.debug(`特效可见性设置为: ${visibility}`);
      if (!visibility) {
        clearTimeout(state.scaleTimer);
        state.scaleTimer = null;
      }
    } catch (error) {
      logger.error(`设置可见性失败:`, error);
    }
  };

  return {
    scheduleEffectHide: (gateIndex) => handleFlowChange(gateIndex, 0),
    updateEffectFlow: (gateIndex, flowRate) => handleFlowChange(gateIndex, flowRate)
  };
}