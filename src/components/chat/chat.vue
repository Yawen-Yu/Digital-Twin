<template>
    <BasePanel 
      :class="[$attrs.class]"
      :style="{transform: `scale(${props.panelScale})`}">
      <template #title>AI助手</template>
      <template #Panelcontent>
        <div class="chat-container">
          <MessageList :messages="chatStore.messages" />
          <ChatControls 
            v-model="inputText"
            @send="sendMessage"
          />
        </div>
      </template>
    </BasePanel>
</template>

<script setup>
import { ref, inject } from 'vue';
import BasePanel from '@/components/common/basePanel.vue';
import MessageList from '@/components/chat/messageList.vue';
import ChatControls from '@/components/chat/chatControls.vue';
import { useChatStore } from '@/store/chatStore';
import { fetchQwenAPI } from '@/services/ai/chatQwen';
import { useToolCallHandler } from '@/services/ai/toolCallHandler';
import { createLogger } from '@/services/log/logger.js';

const App = inject('wdpApp');
const chatStore = useChatStore();
const logger = createLogger('AI助手');
const MAX_HISTORY_LENGTH = 5;
const MAX_TOOL_CALL_DEPTH = 2;
const inputText = ref('');
const props = defineProps({
    panelScale: {
      type: Number,
      default: 1.0
    }
});

const { handle: handleToolCall } = useToolCallHandler(App);
const buildHistory = () => {
  const history = chatStore.messages
    .filter(msg => msg.status !== 'waiting')
    .slice(-MAX_HISTORY_LENGTH)
    .map(msg => ({
      role: msg.type === 'sent' ? 'user' : 'assistant',
      content: msg.text,
      toolCalls: msg.toolCalls ? JSON.parse(JSON.stringify(msg.toolCalls)) : undefined
    }));
  
  logger.debug("构建历史记录:", history);
  return history;
};

const handleToolCalls = async (toolCalls) => {
  logger.debug(`开始处理 ${toolCalls.length} 个工具调用`, toolCalls);
  const toolResults = [];
  for (const toolCall of toolCalls) {
    if (toolCall?.name && toolCall?.arguments) {
      try {
        logger.debug(`调用工具: ${toolCall.name}`, toolCall.arguments);
        const toolResult = await handleToolCall(toolCall);
        logger.debug(`工具调用结果: ${toolCall.name}`, toolResult);
        toolResults.push(toolResult);
      } catch (error) {
        logger.error('工具调用失败:', error);
        const errorResult = {
          tool_call_id: toolCall.id,
          role: "tool",
          name: toolCall.name,
          content: JSON.stringify({
            status: "error",
            message: `工具调用失败: ${error.message || '未知错误'}`
          })
        };
        logger.debug(`工具调用错误: ${toolCall.name}`, errorResult);
        toolResults.push(errorResult);
      }
    }
  }
  
  logger.debug(`完成工具调用处理，返回结果:`, toolResults);
  return toolResults;
};

const sendMessage = async () => {
  const userInput = inputText.value;
  inputText.value = '';
  
  if (!userInput.trim()) return;
  
  logger.debug("用户发送消息:", userInput);
  chatStore.addMessage({ text: userInput, type: 'sent', status: 'normal' });

  try {
    const history = buildHistory();
    chatStore.addMessage({ text: "", type: 'received', status: 'waiting' });
    
    logger.debug("发送请求到API...");
    const { answerContent, toolCalls } = await fetchQwenAPI(userInput, history);
    
    let finalContent = answerContent;
    let currentToolCalls = toolCalls;
    let depth = 0;

    // 递归处理工具调用链
    while (currentToolCalls?.length > 0 && depth < MAX_TOOL_CALL_DEPTH) {
      depth++;
      logger.debug(`开始工具调用链处理 (深度 ${depth}/${MAX_TOOL_CALL_DEPTH})`, currentToolCalls);
      
      try {
        const toolResults = await handleToolCalls(currentToolCalls);
        const contentObj = JSON.parse(toolResults[0].content);
        if(contentObj.status === "success") {
          logger.debug(`发送工具结果到API (深度 ${depth})：`, contentObj.message);
          const response = await fetchQwenAPI(JSON.stringify(contentObj.message));
          finalContent = response.answerContent;
          currentToolCalls = response.toolCalls;
          logger.debug(`工具调用链处理完成 (深度 ${depth})`, {
            finalContent,
            currentToolCalls
          });
        }
      } catch (error) {
        logger.error(`工具调用链处理失败 (深度 ${depth}):`, error);
        finalContent = `工具调用链处理失败: ${error.message || '未知错误'}`;
        break;
      }
    }

    // 处理深度超限情况
    if (currentToolCalls?.length > 0 && depth >= MAX_TOOL_CALL_DEPTH) {
      logger.debug(`警告: 工具调用链已达最大深度限制: ${MAX_TOOL_CALL_DEPTH}`);
      finalContent += "已成功调用对应工具";
    }

    // 更新消息内容
    if (finalContent) {
      logger.debug("更新消息内容:", finalContent);
      chatStore.updateContent(finalContent);
    } else {
      logger.debug("警告: 没有最终内容可更新");
    }
  } catch (error) {
    logger.warn("警告: API请求错误", error);
    chatStore.removeWaitingMessage();
    chatStore.addMessage({ 
        text: `请求出错: ${error.message || '未知错误'}`, 
        type: 'received',
        status: 'error'
    });
  }
};
</script>

<style scoped>
.chat-container {
  position: absolute;
  top: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 10px;
  box-sizing: border-box;
}
</style>