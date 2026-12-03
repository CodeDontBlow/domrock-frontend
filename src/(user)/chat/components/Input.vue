<script setup lang="ts">
import { nextTick, ref } from 'vue'
import Button from '@/components/Button.vue'

const props = withDefaults(
  defineProps<{
    placeholder?: string
    // Enquanto a Lana responde ou simula: dá para digitar, mas não para enviar.
    ocupado?: boolean
    compacto?: boolean
    realceEspecial?: boolean
  }>(),
  {
    placeholder: 'Descreva sua campanha para a Lana!',
    ocupado: false,
    compacto: false,
    realceEspecial: false,
  },
)

const emit = defineEmits<{
  send: [text: string]
  'record-start': []
  'record-stop': []
}>()

const message = ref('')
const isRecording = ref(false)
const campo = ref<HTMLTextAreaElement | null>(null)
const ALTURA_MAXIMA = 160

// Cresce com o texto, como o campo de mensagem do ChatGPT; passa a rolar depois do limite.
function ajustarAltura(): void {
  const textarea = campo.value
  if (!textarea) return
  textarea.style.height = 'auto'
  textarea.style.height = `${Math.min(textarea.scrollHeight, ALTURA_MAXIMA)}px`
}

function handleSend() {
  const text = message.value.trim()
  if (!text || props.ocupado) return

  emit('send', text)
  message.value = ''
  nextTick(ajustarAltura)
}

function toggleRecording(): void {
  isRecording.value = !isRecording.value

  if (isRecording.value) {
    emit('record-start')
  } else {
    emit('record-stop')
  }
}
</script>

<template>
    <div
      class="relative z-10 flex items-end gap-3 py-2 pl-5 pr-3 bg-theme-bg2 border border-theme-bg2 rounded-lg transition-all"
      :class="[compacto ? 'w-2xl' : 'w-full', realceEspecial && 'bg-theme-bg1! shadow-[0_0_var(--highligh-color)] hover:shadow-[0_0_3px_var(--highligh-color)] focus-within:border-highligh-color focus-within:shadow-[0_0_20px_-5px_var(--highligh-color)]!']"
    >
    <textarea
      ref="campo"
      v-model="message"
      rows="1"
      :placeholder="placeholder"
      :aria-label="placeholder || 'Mensagem para a Lana'"
      class="chat-textarea"
      @input="ajustarAltura"
      @keydown.enter.exact.prevent="handleSend"
    />
    <div class="chat-actions">
      <Button
        v-if="!message.trim()"
        variant="record"
        :active="isRecording"
        @click="toggleRecording"
      />
      <Button v-else variant="send" :disabled="ocupado" @click="handleSend" />
    </div>
  </div>
</template>

<style scoped>

.chat-textarea {
  flex: 1;
  max-height: 160px;
  padding: 8px 0;
  border: none;
  outline: none;
  resize: none;
  overflow-y: auto;
  background-color: transparent;
  color: var(--theme-txt-1);
  font-family: var(--font-raleway);
  font-size: 15px;
  line-height: 1.45;
}

.chat-textarea::placeholder {
  color: var(--theme-txt3);
}

.chat-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}
</style>
