import { createLogger } from '../../services/log/logger.js';

const logger = createLogger('BIMNode');

export const nodeManager = (model) => {
    return {
        async getNodeTree(nodeId) {
            try {
                const res = await model.GetNodeTree(nodeId);
                logger.info('获取构件树:', res.result);
                return {
                    success: true,
                    message: '获取构件树成功',
                    data: res.result
                };
            } catch (error) {
                logger.error('获取构件树失败:', error);
                return {
                    success: false,
                    message: `获取构件树失败: ${error.message}`,
                    data: null
                };
            }
        },

        async searchNodeTree(keyword) {
            try {
                const res = await model.GetNodeTreeBySearch(keyword);
                logger.info('搜索结果:', res.result);
                return {
                    success: true,
                    message: '构件树搜索成功',
                    data: res.result
                };
            } catch (error) {
                logger.error('构件树搜索失败:', error);
                return {
                    success: false,
                    message: `构件树搜索失败: ${error.message}`,
                    data: null
                };
            }
        },

        async highlightNode(nodeId, status = false, unique = true, colorStyle = {}) {
            try {
                const defaultStyle = {
                    color: "#FF0000",
                    opacity: 0.5
                };
                const style = { ...defaultStyle, ...colorStyle };
                const res = await model.SetNodeHighLight(nodeId, status, unique, style);
                return {
                    success: true,
                    message: status ? '构件高亮成功' : '构件取消高亮成功',
                    data: res
                };
            } catch (error) {
                logger.error('构件高亮操作失败:', error);
                return {
                    success: false,
                    message: `构件高亮操作失败: ${error.message}`,
                    data: null
                };
            }
        }
    };
};

export default nodeManager;