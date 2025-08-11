import { createLogger } from '../../services/log/logger.js';

const logger = createLogger('BIMModel');

export const modelManager = (App) => {
    const models = new Map();
    let globalModelVisible = false;

    return {
        async getModelList() {
            try {
                const res = await App.DCP.GetModelList();
                return {
                    success: true,
                    message: '获取模型列表成功',
                    data: res.result.data[0]
                };
            } catch (error) {
                return {
                    success: false,
                    message: `获取模型列表失败: ${error.message}`,
                    data: null
                };
            }
        },

        createBIModel: (options) => {
            try {
                return new App.Hierarchy({
                    location: options.location,
                    assetId: options.assetId,
                    assetName: options.assetName,
                    seedId: options.seedId,
                    entityName: options.entityName || "BIM_Model",
                    customId: options.customId || `bim_${Date.now()}`,
                    customData: options.customData || {},
                    tempLoad: options.tempLoad !== undefined ? options.tempLoad : true,
                    castShadow: options.castShadow !== undefined ? options.castShadow : true,
                });
            } catch (error) {
                logger.error('创建BIM模型实例失败:', error);
            }
        },

        async addModel(model, customId) {
            try {
                const res = await App.Scene.Add(model);
                if (customId) {
                    models.set(customId, model);
                    globalModelVisible = true;
                }
                return {
                    success: true,
                    message: '模型添加成功',
                    data: res
                };
            } catch (error) {
                return {
                    success: false,
                    message: `模型添加失败: ${error.message}`,
                    data: null
                };
            }
        },

        async setModelVisibility(customId) {
            try {
                const model = models.get(customId);
                logger.info('模型显隐', globalModelVisible)
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }

                globalModelVisible = !globalModelVisible;
                logger.info('模型显隐', globalModelVisible)
                const res = await model.SetVisible(globalModelVisible);
                return {
                    success: true,
                    message: `模型已${globalModelVisible ? '显示' : '隐藏'}`,
                    data: res
                };
            } catch (error) {
                logger.error('模型显隐设置失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async toggleBuildingDisassembly(customId) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }

                logger.info(model)
                const res = await model.SetDisassembly();
                return {
                    success: true,
                    message: res ? '模型拆楼状态已更新' : '模型拆楼状态未改变'
                };
            } catch (error) {
                logger.error('模型拆楼处理失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async setModelLocation(customId, coordinates) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }
                const res = await model.SetLocation(coordinates);
                return {
                    success: true,
                    message: '模型位置已更新',
                    data: res
                };
            } catch (error) {
                logger.error('模型位置设置失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async setModelRotation(customId, rotation) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }

                const res = await model.SetRotator(rotation);
                return {
                    success: true,
                    message: '模型旋转角度已更新',
                    data: res
                };
            } catch (error) {
                logger.error('模型旋转设置失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async focusModel(customId) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }
                const res = await model.SetFocus();
                return {
                    success: true,
                    message: '模型聚焦操作已执行',
                    data: res
                };
            } catch (error) {
                logger.error('模型聚焦失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async performModelSection(customId, options) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }
                logger.info("模型实例为:", model)

                const sectionOptions = {
                    coordZRef: options.coordZRef || 'ground',
                    strokeColor: options.strokeColor || '00B3E5',
                    strokeWeight: options.strokeWeight || 0.8,
                    invert: options.invert !== undefined ? options.invert : false,
                    showlocation: options.showlocation !== undefined ? options.showlocation : true,
                    transform: {
                        location: model.location,
                        rotator: options.transform?.rotator || { pitch: 0, yaw: 0, roll: 0 },
                        size: options.transform?.size || [100, 100, 100]
                    }
                };

                const res = await model.StartModelSection(sectionOptions);
                return {
                    success: true,
                    message: '模型剖切操作已执行',
                    data: res
                };
            } catch (error) {
                logger.error('模型剖切失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async resetModelSection(customId) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }

                const res = await model.ResetModelSection();
                return {
                    success: true,
                    message: '模型剖切已重置',
                    data: res
                };
            } catch (error) {
                logger.error('重置模型剖切失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async endModelSection(customId) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }

                logger.info("模型实例为:", model)
                const res = await model.EndModelSection();
                return {
                    success: true,
                    message: '模型剖切已关闭',
                    data: res
                };
            } catch (error) {
                logger.error('关闭模型剖切失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        },

        async unloadModel(customId) {
            try {
                const model = models.get(customId);
                if (!model) {
                    return {
                        success: false,
                        message: `未找到模型实例: ${customId}`
                    };
                }

                const res = await model.Delete();
                if (res.success) {
                    models.delete(customId);
                }
                return {
                    success: res.success,
                    message: res.success ? '模型卸载成功' : '模型卸载失败',
                    data: res
                };
            } catch (error) {
                logger.error('模型卸载失败:', error);
                return {
                    success: false,
                    message: error.message
                };
            }
        }
    };
};

export default modelManager;
