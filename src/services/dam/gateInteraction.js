import { useWaterDamStore } from '@/store/waterDamStore';

export function gateInteraction() {
    const damStore = useWaterDamStore();
    // 输入验证函数
    const validateInput = (input, index) => {
      if (!input) return '输入不能为空';
      if (!/^[0-9.]+$/.test(input)) return '只能输入数字和小数点';
      if ((input.match(/\./g) || []).length > 1) return '只能输入一个小数点';
    
      const value = parseFloat(input);
      if (isNaN(value)) return '请输入有效的数字';
      if (value < 0 || value > 2) return `闸门：${index+1}# 输入值超出允许范围（0-4米）`;
      return null;
    };

    // 水位模拟优化
    const simulateWaterLevel = (lastUpdateTime) => {
      const now = Date.now();
      const elapsedSeconds = (now - lastUpdateTime.value) / 1000;
      lastUpdateTime.value = now;
      const totalFlow = damStore.totalOverflow 
      if (totalFlow > 0) {
        const heightChange = -totalFlow * elapsedSeconds * 0.00002;
        damStore.updateWaterLevel(heightChange);
      }
    };

  return {
    validateInput,
    simulateWaterLevel
  };
}