<script setup lang="ts">
import type { SituacaoDoMes } from '../stores/importacao'

// situacao-importacao do protótipo (2003:1633): ponto de 8px na cor da situação e o rótulo em
// Label/Texto2. "Na fila" e "Não enviado" são da fila de meses, que o protótipo não tem: ficam em Texto3.
const props = defineProps<{ situacao: SituacaoDoMes }>()

const VISUAL: Record<SituacaoDoMes, { rotulo: string; ponto: string }> = {
  PROCESSANDO: { rotulo: 'Processando', ponto: 'bg-highlight-color' },
  CONCLUIDO: { rotulo: 'Concluída', ponto: 'bg-highlight-color' },
  PENDENTE: { rotulo: 'Pendente', ponto: 'bg-red' },
  FALHA: { rotulo: 'Falha', ponto: 'bg-red' },
  NA_FILA: { rotulo: 'Na fila', ponto: 'bg-theme-txt3' },
  NAO_ENVIADO: { rotulo: 'Não enviado', ponto: 'bg-theme-txt3' },
}
</script>

<template>
  <span
    class="inline-flex items-center gap-2 font-label text-[14px] whitespace-nowrap text-theme-txt2"
  >
    <span
      class="size-2 shrink-0 rounded-full"
      :class="VISUAL[props.situacao].ponto"
      aria-hidden="true"
    ></span>
    {{ VISUAL[props.situacao].rotulo }}
  </span>
</template>
