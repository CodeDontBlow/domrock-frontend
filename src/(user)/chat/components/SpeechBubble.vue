<script setup lang="ts">
import { computed } from 'vue'
import { renderizarMarkdown } from '../formatacao'
import type { PapelMensagem } from '../types'

const props = withDefaults(
  defineProps<{
    message?: string
    papel?: PapelMensagem
  }>(),
  {
    message: '',
    papel: 'usuario',
  },
)

// Só a Lana responde em Markdown; o texto do usuário é exibido literalmente.
const html = computed(() => (props.papel === 'agente' ? renderizarMarkdown(props.message) : ''))
</script>

<template>
  <div
    v-if="papel === 'agente'"
    class="speech-bubble speech-bubble--agente text-body font-raleway"
    v-html="html"
  />
  <div v-else-if="papel === 'sistema'" class="speech-bubble speech-bubble--sistema">
    <span class="sistema-linha" aria-hidden="true" />
    <span class="sistema-texto">{{ message }}</span>
    <span class="sistema-linha" aria-hidden="true" />
  </div>
  <div
    v-else
    class="speech-bubble"
    :class="`speech-bubble--${papel}`"
    :role="papel === 'erro' ? 'alert' : undefined"
  >
    <!-- Texto contrastante só no balão destacado do usuário: o de erro tem fundo transparente sobre o tema. -->
    <p class="text-body font-raleway" :class="{ 'text-theme-bg1': papel === 'usuario' }">
      {{ message }}
    </p>
  </div>
</template>

<style scoped>
.speech-bubble {
  display: inline-block;
  max-width: 500px;
  align-self: flex-end;
  padding: 10px 15px;
  border-radius: 15px;
  border-bottom-right-radius: 0;
  background-color: var(--highligh-color);
  line-height: 1.2;
  white-space: pre-wrap;
}

.speech-bubble--agente {
  align-self: flex-start;
  width: 100%;
  max-width: 100%;
  padding: 4px 0;
  border-radius: 0;
  background-color: transparent;
  color: var(--theme-txt-1);
  font-family: var(--font-raleway);
  white-space: normal;
}

.speech-bubble--agente :deep(p + p),
.speech-bubble--agente :deep(ul),
.speech-bubble--agente :deep(ol) {
  margin-top: 10px;
}

.speech-bubble--agente :deep(ul),
.speech-bubble--agente :deep(ol) {
  padding-left: 20px;
}

.speech-bubble--agente :deep(strong) {
  font-weight: 700;
}

.speech-bubble--erro {
  align-self: flex-start;
  max-width: 620px;
  border-radius: 6px;
  background-color: transparent;
  box-shadow: inset 3px 0 0 var(--color-red);
  color: var(--theme-txt-1);
  font-family: var(--font-raleway);
  font-size: 14px;
  line-height: 1.5;
}

.speech-bubble--sistema {
  align-self: stretch;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
  background-color: transparent;
  border-radius: 0;
}

.sistema-linha {
  flex: 1;
  height: 1px;
  background-color: color-mix(in srgb, var(--theme-txt-1) 10%, transparent);
}

.sistema-texto {
  color: var(--theme-txt2);
  font-family: var(--font-raleway);
  font-size: 12px;
  white-space: nowrap;
}
</style>
