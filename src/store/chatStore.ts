import { defineStore } from 'pinia';

// 定义消息状态枚举
enum MessageStatus {
	Waiting = 'waiting',
	Normal = 'normal',
	Error = 'error',
}

// 更新 Message 接口
interface Message {
	id: number;
	text: string;
	type: string;
	status: MessageStatus;
}

// 定义 store 状态的接口
interface ChatState {
	messages: Message[];
}

export const useChatStore = defineStore('chat', {
	state: (): ChatState => ({
		messages: [],
	}),
	actions: {
		addMessage(message: { text: string; type: string; status: MessageStatus }) {
			this.messages.push({
				id: Date.now(),
				text: message.text,
				type: message.type,
				status: message.status,
			});
		},

		clearMessages() {
			this.messages = [];
		},

		updateContent(content: string) {
			if (this.messages.length > 0) {
				const lastMessage = this.messages[this.messages.length - 1];
				if (lastMessage.type === 'received') {
					lastMessage.text = content;
					lastMessage.status = 'normal';
				}
			}
		},

		removeWaitingMessage() {
			const index = this.messages.findIndex(
				(m: Message) => m.status === MessageStatus.Waiting
			);
			if (index > -1) {
				this.messages.splice(index, 1);
			}
		},

		updateStatus(status: MessageStatus) {
			if (this.messages.length > 0) {
				const lastMessage = this.messages[this.messages.length - 1];
				lastMessage.status = status;
			}
		},
	},
});
