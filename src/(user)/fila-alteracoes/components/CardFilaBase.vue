<script setup lang="ts">
import { computed } from 'vue'
import type { SolicitacaoDetalheResponse } from '../services/correcoes'
import type { SolicitacaoBaseCard } from '../types'
import { formatarData, formatarSolicitante, rotuloTipo } from '../formatacao'

const props = defineProps<{
  solicitacao: SolicitacaoDetalheResponse | SolicitacaoBaseCard
  selecionavel?: boolean
}>()

const emit = defineEmits<{
  (e: 'selecionar', solicitacao: SolicitacaoDetalheResponse | SolicitacaoBaseCard): void
}>()

const tipoRotulo = computed(() => rotuloTipo(props.solicitacao.tipo))

const matriculaTexto = computed(() => {
  const s = props.solicitacao as SolicitacaoDetalheResponse & SolicitacaoBaseCard
  if (s.matricula) return s.matricula
  if (s.matriculas && s.matriculas.length > 0) {
    return s.matriculas.join(', ')
  }
  if (s.matriculasCount) {
    return `${s.matriculasCount} Matrícula${s.matriculasCount > 1 ? 's' : ''}`
  }
  return ''
})

const valorAnteriorTexto = computed(() => {
  const s = props.solicitacao as SolicitacaoDetalheResponse & SolicitacaoBaseCard
  if (s.antes !== undefined && s.antes !== null) return String(s.antes)
  return s.valorAnterior || '—'
})

const valorDepoisTexto = computed(() => {
  const s = props.solicitacao as SolicitacaoDetalheResponse & SolicitacaoBaseCard
  if (s.depois !== undefined && s.depois !== null) return String(s.depois)
  return s.valorAposMudanca || '—'
})

const solicitanteTexto = computed(() => {
  const s = props.solicitacao as SolicitacaoDetalheResponse & SolicitacaoBaseCard
  return formatarSolicitante(s.origem, s.autor?.nome || s.solicitante)
})

const dataTexto = computed(() => {
  const s = props.solicitacao as SolicitacaoDetalheResponse & SolicitacaoBaseCard
  if (s.submetidoEm) return s.submetidoEm
  if (s.criada_em) return formatarData(s.criada_em)
  return ''
})
</script>

<template>
  <article
    class="w-[450px] min-w-[380px] max-sm:w-full max-sm:min-w-0 shrink-0 flex flex-col justify-between bg-theme-bg2 border border-theme-txt3 rounded-[10px] font-raleway text-theme-txt1 box-border transition-all duration-150 outline-none"
    :class="
      selecionavel
        ? 'cursor-pointer hover:border-highligh-color focus-visible:border-highligh-color focus-visible:-translate-y-0.5'
        : ''
    "
    tabindex="0"
    role="button"
    @click="emit('selecionar', solicitacao)"
    @keydown.enter="emit('selecionar', solicitacao)"
    @keydown.space.prevent="emit('selecionar', solicitacao)"
  >
    <div class="p-4 flex flex-col gap-3.5">
      <!-- Tags superiores: TIPO, COMPETÊNCIA, MATRÍCULAS -->
      <div class="flex items-center gap-3 flex-wrap">
        <div class="flex flex-col gap-1">
          <span class="font-inconsolata text-metadata text-theme-txt2 uppercase">TIPO</span>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full font-inconsolata text-label leading-[18px] whitespace-nowrap bg-highligh-color/15 text-highligh-color"
          >
            {{ tipoRotulo }}
          </span>
        </div>

        <div class="flex flex-col gap-1">
          <span class="font-inconsolata text-metadata text-theme-txt2 uppercase"
            >COMPETÊNCIA</span
          >
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full font-inconsolata text-label leading-[18px] whitespace-nowrap bg-highligh-color/15 text-highligh-color"
          >
            {{ solicitacao.competencia }}
          </span>
        </div>

        <div class="flex flex-col gap-1">
          <span class="font-inconsolata text-metadata text-theme-txt2 uppercase"
            >MATRÍCULAS</span
          >
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full font-inconsolata text-label leading-[18px] whitespace-nowrap bg-theme-txt2/15 text-theme-txt2"
          >
            {{ matriculaTexto }}
          </span>
        </div>
      </div>

      <!-- Motivo em itálico -->
      <p class="m-0 text-body leading-snug text-theme-txt1">
        <em>{{ solicitacao.motivo }}</em>
      </p>

      <!-- Comparativo: Anterior -> Após Mudança -->
      <div
        class="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 bg-theme-bg1/60 rounded-lg p-3"
      >
        <div class="flex flex-col gap-0.5">
          <span class="font-inconsolata text-[11px] text-theme-txt2 uppercase"
            >VALOR ANTERIOR</span
          >
          <p class="m-0 font-inconsolata text-[13px] leading-tight text-theme-txt1">
            {{ valorAnteriorTexto }}
          </p>
        </div>

        <i class="bi bi-arrow-right text-[16px] text-theme-txt3" aria-hidden="true" />

        <div class="flex flex-col gap-0.5">
          <span class="font-inconsolata text-[11px] text-theme-txt2 uppercase"
            >VALOR APÓS MUDANÇA</span
          >
          <p class="m-0 font-inconsolata text-[13px] leading-tight text-theme-txt1">
            {{ valorDepoisTexto }}
          </p>
        </div>
      </div>
    </div>

    <!-- Rodapé -->
    <footer
      class="flex flex-wrap justify-between items-center gap-x-4 gap-y-1 py-2.5 px-4 border-t border-theme-txt3 font-inconsolata text-metadata text-theme-txt1"
    >
      <span class="whitespace-nowrap">{{ solicitanteTexto }}</span>
      <span v-if="dataTexto" class="whitespace-nowrap">Submetido em {{ dataTexto }}</span>
    </footer>
  </article>
</template>
