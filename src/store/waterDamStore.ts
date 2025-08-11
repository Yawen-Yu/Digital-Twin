import { defineStore } from 'pinia';

export const DEFAULT_ELEVATION = 96;

// 定义水坝项的接口
interface DamItem {
  id: number;
  eid: string;
  name: string;
  defaultHeight: number;
  currentLocation: [number, number, number];
  status: 'open' | 'closed';
  flowRate: number;
  targetOpenness: number;
}

// 定义水坝状态的类型
interface WaterDamState {
  dams: Record<number, DamItem>;
  waterLevel: number;
}

export const useWaterDamStore = defineStore('waterDam', {
  state: (): WaterDamState => ({
    dams: {
      1: {
        id: 1,
        eid: '-9083760277022993354',
        name: '1号闸门',
        defaultHeight: DEFAULT_ELEVATION,
        currentLocation: [111.4951630720948, 30.49151925228243, DEFAULT_ELEVATION],
        status: 'closed',
        flowRate: 0,
        targetOpenness: 0
      },
      2: {
        id: 2,
        eid: '-9083760277022996287',
        name: '2号闸门',
        defaultHeight: DEFAULT_ELEVATION,
        currentLocation: [111.49522099548405, 30.491541816347983, DEFAULT_ELEVATION],
        status: 'closed',
        flowRate: 0,
        targetOpenness: 0
      },
      3: {
        id: 3,
        eid: '-9083760277022999035',
        name: '3号闸门',
        defaultHeight: DEFAULT_ELEVATION,
        currentLocation: [111.49527859594517, 30.49156392554532, DEFAULT_ELEVATION],
        status: 'closed',
        flowRate: 0,
        targetOpenness: 0
      }
    },
    waterLevel: 28.46,
  }),

  getters: {
    getDamState: (state) => (damId: number) => {
      return state.dams[damId];
    },
    getAllDams: (state) => {
      return Object.values(state.dams);
    },
    totalOverflow: (state) => {
      return Object.values<DamItem>(state.dams).reduce((sum: number, dam: DamItem) => sum + (dam.flowRate || 0), 0);
    }
  },

  actions: {
    updateWaterLevel(heightChange: number | string) {
      const waterLevelChange = Number(heightChange);
      const waterLevel = Number(this.waterLevel);
      if (!isNaN(waterLevelChange)) {
        this.waterLevel = waterLevel + waterLevelChange; 
      } 
    },
    
    updateDamPosition(damId: number, coordinates: [number, number, number]) {
      if (this.dams[damId]) {
        this.dams[damId].currentLocation = [...coordinates];
        this.dams[damId].status = coordinates[2] > DEFAULT_ELEVATION ? 'open' : 'closed';
      }
    },
    
    updateDamFlowRate(damId: number, flowRate: number) {
      if (this.dams[damId]) {
        this.dams[damId].flowRate = flowRate;
      }
    }
  }
});