import OpenAI from 'openai';
import { useChatStore } from '@/store/chatStore';
import { createLogger } from '@/services/log/logger';
import {
	weatherTools,
	floodTools,
	lightTools,
	cameraTools,
	damTools,
} from '@/services/ai/toolDefinitions';

const logger = createLogger('fetchQwenAPI');

// 定义工具配置映射
const toolConfigs = [
	{ name: 'change_weather', module: weatherTools },
	{ name: 'run_water_flood', module: floodTools },
	{ name: 'delete_water_flood', module: floodTools },
	{ name: 'set_skylight', module: lightTools },
	{ name: 'set_camera_movement', module: cameraTools },
	{ name: 'set_camera_rotation', module: cameraTools },
	{ name: 'set_camera_flyto', module: cameraTools },
	{ name: 'set_camera_stop', module: cameraTools },
	{ name: 'move_dam_animation', module: damTools },
];

// 创建工具定义数组
const availableTools = toolConfigs.map(({ name, module }) => ({
	type: 'function',
	function: {
		name,
		...module[name],
	},
}));

// 解析工具参数
const parseToolCall = (toolCall) => {
	try {
		const args = toolCall.args;

		// 记录原始参数
		logger.debug(`[工具参数解析] 原始参数: `, args);

		// 处理可能的JSON拼接问题
		const sanitizedArgs = args.replace(/(\})\s*(\{)/g, '$1,$2');
		logger.debug(`[工具参数解析] 清理后参数:`, sanitizedArgs);

		const parsedArgs = JSON.parse(sanitizedArgs);
		logger.debug(`[工具参数解析] 解析成功:`, parsedArgs);

		return {
			id: toolCall.id,
			name: toolCall.name,
			arguments: parsedArgs,
		};
	} catch (error) {
		logger.error('工具参数解析失败: ${error.message}');
	}
};

export const fetchQwenAPI = async (message, history = []) => {
	const chatStore = useChatStore();
	try {
		let openai;
		if (import.meta.env.DEV) {
			openai = new OpenAI({
				apiKey: import.meta.env.VITE_DASHSCOPE_API_KEY,
				baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
				dangerouslyAllowBrowser: true,
			});
		}

		logger.debug('开始API请求', {
			message: message,
			history: history,
		});

		const SYSTEM_MESSAGE = {
			role: 'system',
			content:
				'请优先使用工具，如果不确定的话，请询问使用者并根据使用者意图判断是否要使用工具。',
		};

		const initialMessages =
			history.length === 0 ? [SYSTEM_MESSAGE] : [...history];

		const messages = [...initialMessages, { role: 'user', content: message }];

		const completion = await openai.chat.completions.create({
			model: 'qwen-plus-2025-07-14',
			messages: messages,
			tools: availableTools,
			tool_choice: 'auto',
			parallel_tool_calls: true,
			stream: true,
		});

		const toolCallsBuffer = [];
		const startTime = Date.now();
		let answerContent = '';
		let chunkCount = 0;
		let receivedToolCalls = 0;
		let lastContentUpdate = '';
		let receivedFirstChunk = false;

		for await (const chunk of completion) {
			chunkCount++;

			if (!receivedFirstChunk) {
				receivedFirstChunk = true;
				const timeToFirstChunk = Date.now() - startTime;
				logger.debug(`收到第一个数据块 (${timeToFirstChunk}ms)：`, chunk);
			}
			logger.debug(
				`收到数据块 #${chunkCount} (${Date.now() - startTime}ms)：`,
				chunk
			);
			const delta = chunk.choices?.[0]?.delta || {};

			// 处理内容更新
			if (delta.content) {
				answerContent += delta.content;

				// 避免频繁更新UI
				if (
					answerContent.length - lastContentUpdate.length > 20 ||
					answerContent.endsWith('\n') ||
					!delta.content
				) {
					chatStore.updateContent(answerContent);
					lastContentUpdate = answerContent;
				}
			}

			// 处理工具调用
			if (delta.tool_calls?.length > 0) {
				for (const toolCall of delta.tool_calls) {
					const index = toolCall.index || 0;

					if (!toolCallsBuffer[index]) {
						toolCallsBuffer[index] = {
							id: '',
							name: '',
							args: '',
						};
						receivedToolCalls++;
						logger.debug(`检测到新工具调用 #${index}`, toolCall);
					}

					const buffer = toolCallsBuffer[index];
					if (toolCall.id) buffer.id = toolCall.id;
					if (toolCall.function?.name) {
						if (buffer.name !== toolCall.function.name) {
							logger.debug(
								`工具调用 #${index} 名称: ${toolCall.function.name}`
							);
							buffer.name = toolCall.function.name;
						}
					}
					if (toolCall.function?.arguments) {
						buffer.args += toolCall.function.arguments;
					}
				}
			}
		}

		const requestDuration = Date.now() - startTime;
		logger.debug('API请求完成', {
			duration: `${requestDuration}ms`,
			chunks: chunkCount,
			content: answerContent,
			toolCalls: toolCallsBuffer,
		});

		// 解析所有工具调用
		const parsedToolCalls = toolCallsBuffer.map(parseToolCall);

		// 记录最终结果
		logger.debug('API响应结果', {
			answerContent:
				answerContent.substring(0, 100) +
				(answerContent.length > 100 ? '...' : ''),
			toolCalls: parsedToolCalls.map((tc) => ({
				name: tc.name,
				arguments: tc.arguments,
				id: tc.id.substring(0, 8) + '...',
			})),
		});

		return {
			answerContent,
			toolCalls: parsedToolCalls,
		};
	} catch (error) {
		logger.error('API请求错误', error);

		// 记录更详细的错误信息
		if (error.response) {
			logger.error('API错误详情', {
				status: error.response.status,
				data: error.response.data,
			});
		}
	}
};
