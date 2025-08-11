import { ref } from 'vue';
const dynamicWaterInstances = ref({});
let instanceCounter = 0;

export const useDynamicWater = (App) => {
  const generateWaterSurface = async (guid, path, offset) => {
    const jsondata = {
      apiClassName: "WimDynamicWaterAPIRegister",
      apiFuncName: "GenerateWaterSurface",
      args: { guid, path, offset }
    };
    const res = await App.Customize.RunCustomizeApi(jsondata);
    
    if (res.result?.sceneChangeInfo?.addedEids?.length > 0) {
      dynamicWaterInstances.value[instanceCounter] = res.result.sceneChangeInfo.addedEids;
    }
    return res;
  };

  // 更新动态河道材质
  const updateMaterial = async (guid, eid, direction, speed, rippleScale) => {
    const jsondata = {
      apiClassName: "WimDynamicWaterAPIRegister",
      apiFuncName: "UpdateMaterial",
      args: { guid, eid, direction, speed, rippleScale }
    };
    return await App.Customize.RunCustomizeApi(jsondata);
  };

  // 水位整体驱动变化
  const raiseWaterSurface = async (guid, eid, changeHeight, duration = 5) => {
    const jsondata = {
      apiClassName: "WimDynamicWaterAPIRegister",
      apiFuncName: "RaiseWaterSurface",
      args: { guid, eid, changeHeight, duration }
    };
    return await App.Customize.RunCustomizeApi(jsondata);
  };

  // 加载断面数据
  const loadRiverSectionData = async (guid, eid, path) => {
    const jsondata = {
      apiClassName: "WimDynamicWaterAPIRegister",
      apiFuncName: "LoadRiversectionData",
      args: { guid, eid, path }
    };
    return await App.Customize.RunCustomizeApi(jsondata);
  };

  // 断面驱动水体
  const raiseRiverSection = async (guid, eid, sections) => {
    const jsondata = {
      apiClassName: "WimDynamicWaterAPIRegister",
      apiFuncName: "RasieRiversection",
      args: { guid, eid, sections }
    };
    return await App.Customize.RunCustomizeApi(jsondata);
  };

  const getWaterInstance = (instanceCounter) => dynamicWaterInstances.value[instanceCounter] || [];

  const clearWaterInstance = (instanceCounter) => {
    if (dynamicWaterInstances.value[instanceCounter]) {
      delete dynamicWaterInstances.value[instanceCounter];
    }
  };
  
  const getAllWaterInstances = () => {
    return JSON.parse(JSON.stringify(dynamicWaterInstances.value));
  };

  return {
    generateWaterSurface,
    updateMaterial,
    raiseWaterSurface,
    loadRiverSectionData,
    raiseRiverSection,
    getWaterInstance,
    clearWaterInstance,
    getAllWaterInstances
  };
};