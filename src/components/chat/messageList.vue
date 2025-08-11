<template>
	<div
		class="message-list"
		ref="messageListRef"
		@mousedown.stop
		@mouseup.stop
		@click.stop>
		<div
			v-for="(msg, index) in messages"
			:key="index"
			:class="[
				'message-bubble',
				{
					sent: msg.type === 'sent',
				},
			]">
			<div v-if="msg.status === 'waiting'" class="typing-indicator">
				<div class="dot"></div>
				<div class="dot"></div>
				<div class="dot"></div>
			</div>
			<div
				v-else
				class="markdown-content"
				v-html="renderMarkdown(msg.text)"></div>
		</div>
	</div>
</template>

<script setup>
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { ref, watch, nextTick, onMounted } from 'vue';

const props = defineProps({
	messages: {
		type: Array,
		required: true,
	},
});

marked.setOptions({
	breaks: true,
	highlight: (code) => {
		try {
			return hljs.highlightAuto(code).value;
		} catch (e) {
			return code;
		}
	},
});

const renderMarkdown = (text) => {
	const rawHtml = marked.parse(text);
	return DOMPurify.sanitize(rawHtml);
};

const messageListRef = ref(null);
const isUserScrolled = ref(false);

const scrollToBottom = () => {
	if (messageListRef.value && !isUserScrolled.value) {
		messageListRef.value.scrollTop = messageListRef.value.scrollHeight;
	}
};

onMounted(() => {
	messageListRef.value?.addEventListener('scroll', () => {
		const { scrollTop, scrollHeight, clientHeight } = messageListRef.value;
		isUserScrolled.value = scrollTop + clientHeight < scrollHeight - 30;
	});
});

watch(
	() => props.messages,
	async () => {
		await nextTick();
		scrollToBottom();
	},
	{ deep: true }
);
</script>

<style scoped>
.message-list {
	position: relative;
	margin-top: 25px;
	flex: 1;
	overflow-y: auto;
	overflow-x: hidden;
	margin-bottom: 10px;
	padding: 5px;
	display: flex;
	flex-direction: column;
	max-height: 200px;
	z-index: 1;
	cursor: default !important;
	pointer-events: auto;
	user-select: text !important;
	-webkit-user-select: text !important;
	-moz-user-select: text !important;
}

.message-list::-webkit-scrollbar {
	width: 8px;
}

.message-list::-webkit-scrollbar-track {
	background: rgba(255, 255, 255, 0.1);
}

.message-list::-webkit-scrollbar-thumb {
	background: rgba(255, 255, 255, 0.3);
	border-radius: 4px;
}

.message-bubble {
	max-width: min(80%, 600px);
	min-width: 40px;
	padding: 5px 10px;
	margin-bottom: 8px;
	border-radius: 18px;
	background-color: #f1f1f1;
	word-wrap: break-word;
	display: inline-block;
	width: fit-content;
	position: relative;
	margin: 0 12px 8px;
}

.message-bubble,
.markdown-content {
	user-select: text !important;
	-webkit-user-select: text !important;
	-moz-user-select: text !important;
}

.message-bubble.sent {
	margin-right: 2px;
	background-color: #95ec69;
	color: black;
	margin-left: auto;
	margin-bottom: 8px;
}

.typing-indicator {
	display: flex;
	padding: 5px 10px;
	justify-content: center;
}

.dot {
	width: 4px;
	height: 4px;
	margin: 0 2px;
	background: #000000;
	border-radius: 50%;
	animation: bounce 1.4s infinite ease-in-out;
}

.dot:nth-child(2) {
	animation-delay: 0.2s;
}

.dot:nth-child(3) {
	animation-delay: 0.4s;
}

@keyframes bounce {
	0%,
	80%,
	100% {
		transform: translateY(0);
	}
	40% {
		transform: translateY(-6px);
	}
}

.markdown-content {
	line-height: 1.6;
}

.markdown-content :is(h1, h2, h3) {
	margin: 0.8em 0;
	font-weight: bold;
}

.markdown-content pre {
	background-color: #f5f5f5;
	padding: 12px;
	border-radius: 6px;
	overflow-x: auto;
}

.markdown-content code {
	font-family: 'Courier New', monospace;
	font-size: 0.9em;
}
</style>
