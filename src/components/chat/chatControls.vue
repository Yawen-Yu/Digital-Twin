<template>
  <div class="chat-controls">
    <div class="input-container">
      <input 
        type="text" 
        class="message-input" 
        placeholder="输入消息..."
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        @mousedown.stop
        @keyup.enter="$emit('send')"
      />
      <button 
        class="send-button" 
        @click="$emit('send')"
      >
        发送
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: String,
    required: true
  }
});

defineEmits(['update:modelValue', 'send']);
</script>

<style scoped>
  .chat-controls {
    position: absolute;
    bottom: 40px;
    right: 30px;
    z-index: 1;
  }

  .input-container {
    display: flex;
    gap: 15px;
    align-items: center;
    justify-content: space-between;
  }

  .message-input {
    padding: 4px 16px;
    border: 1px solid #ddd;
    width: 260px;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.3s;
    z-index: 1;
    color: white;
    background-color: #333;
  }

  .message-input:hover::placeholder {
    opacity: 0;
  }

  .message-input::placeholder {
    color: #ddd;
    opacity: 1;
    transition: opacity 0.3s ease;
  }

  .message-input:focus {
    border-color: #5d91c1;
  }

  .send-button {
    padding: 4px 24px;
    width: 80px;
    background-color: #5d91c1;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 550;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease, transform 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    z-index: 1;
    opacity: 0.9;
  }

  .send-button:hover {
    background-color: #5d91c1;
    transform: translateY(-5px);
    box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
  }

  .send-button:active {
    transform: translateY(0);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .send-button:disabled {
    animation: none;
    opacity: 0.5;
  }
</style>