<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { SolicitacaoPeriodoDepois } from '../types'
import { formatarData } from '../../fila-alteracoes/formatacao'

export type StatusSolicitacao = 'rascunho' | 'enviada' | 'aprovada' | 'erro'

export interface SolicitacaoIntercorrenciaProps {
  tipo?: string
  tipo_rotulo?: string | null
  depois?: SolicitacaoPeriodoDepois | null
  depois_rotulo?: string | null
  matricula?: string
  motivo?: string
  status?: StatusSolicitacao | string
  enviada?: boolean
  erro?: string | null
}

const props = withDefaults(defineProps<SolicitacaoIntercorrenciaProps>(), {
  tipo: '',
  tipo_rotulo: '',
  depois: null,
  depois_rotulo: '',
  matricula: '',
  motivo: '',
  status: 'rascunho',
  enviada: false,
  erro: null,
})

const emit = defineEmits<{
  (e: 'cancelar'): void
  (e: 'solicitar', motivo: string): void
  (e: 'salvar-motivo', novoMotivo: string): void
}>()

const motivoEditado = ref(props.motivo)
let ultimoMotivoEmitido = props.motivo
const solicitadoLocalmente = ref(false)

function extrairInicio(): string {
  if (props.depois && typeof props.depois === 'object' && 'data_inicio' in props.depois) {
    return props.depois.data_inicio || ''
  }
  return ''
}

function extrairFim(): string {
  if (props.depois && typeof props.depois === 'object' && 'data_fim' in props.depois) {
    return props.depois.data_fim || ''
  }
  return ''
}

const dataInicioEditada = ref(extrairInicio())
const dataFimEditada = ref(extrairFim())

watch(
  () => props.depois,
  () => {
    dataInicioEditada.value = extrairInicio()
    dataFimEditada.value = extrairFim()
  },
  { deep: true },
)

// Normalização para comparar YYYY-MM-DD ou DD/MM/YYYY
function normalizarDataParaComparar(d: string): string {
  const limpo = d.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(limpo)) return limpo
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(limpo)) {
    const [dia, mes, ano] = limpo.split('/')
    return `${ano}-${mes}-${dia}`
  }
  return limpo
}

const erroData = computed<string | null>(() => {
  if (dataInicioEditada.value && dataFimEditada.value) {
    const i = normalizarDataParaComparar(dataInicioEditada.value)
    const f = normalizarDataParaComparar(dataFimEditada.value)
    if (f < i) {
      return 'A data final precisa ser igual ou posterior à inicial'
    }
  }
  return null
})

const tipoExibicao = computed(() => {
  return props.tipo_rotulo || props.tipo || ''
})

const statusEfetivo = computed<'enviada' | 'aprovada' | 'erro' | null>(() => {
  if (props.erro) return 'erro'
  if (props.status === 'erro') return 'erro'
  if (props.status === 'aprovada') return 'aprovada'
  if (props.status === 'enviada' || props.enviada || solicitadoLocalmente.value) return 'enviada'
  return null
})

function salvarMotivo() {
  if (motivoEditado.value !== ultimoMotivoEmitido) {
    ultimoMotivoEmitido = motivoEditado.value
    emit('salvar-motivo', motivoEditado.value)
  }
}

watch(
  () => props.motivo,
  (novo) => {
    motivoEditado.value = novo
    ultimoMotivoEmitido = novo
  },
)

watch(motivoEditado, () => {
  salvarMotivo()
})

function handleSolicitar() {
  if (erroData.value) return
  solicitadoLocalmente.value = true
  emit('solicitar', motivoEditado.value)
}

function handleCancelar() {
  solicitadoLocalmente.value = false
  emit('cancelar')
}
</script>

<template>
  <div class="w-full max-w-[800px] font-raleway text-theme-txt-1 flex flex-col gap-5">
    <!-- Card de solicitação (Figma 964:3251) -->
    <article
      class="w-full bg-theme-bg1 border-2 border-theme-bg2 rounded-[20px] p-6 flex flex-col gap-6 box-border"
      aria-labelledby="titulo-solicitacao-intercorrencia"
    >
      <!-- Cabeçalho -->
      <header class="flex justify-between items-center gap-4">
        <div class="flex items-center gap-2.5">
          <i class="bi bi-person-exclamation text-[20px] text-highligh-color" aria-hidden="true" />
          <h3
            id="titulo-solicitacao-intercorrencia"
            class="m-0 text-highlight-1 font-medium text-theme-txt-1"
          >
            Solicitação de Abertura de Intercorrência
          </h3>
        </div>

        <div
          class="inline-flex items-center px-2.5 py-[3px] rounded-full bg-highligh-color/15 text-highligh-color font-inconsolata text-metadata font-normal whitespace-nowrap"
        >
          <span>Feito com Lana</span>
        </div>
      </header>

      <!-- Conteúdo detalhado: Tipo, Período, Matrículas e Motivo -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Coluna da Esquerda: Metadados estruturados -->
        <div class="flex flex-col gap-5">
          <!-- Tipo -->
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-1.5">
              <i class="bi bi-card-text text-[15px] text-theme-txt3" aria-hidden="true" />
              <span class="font-inconsolata text-label text-theme-txt3 uppercase">TIPO</span>
            </div>
            <span class="text-body text-theme-txt-1">{{ tipoExibicao }}</span>
          </div>

          <!-- Período: Início e Fim -->
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-1.5">
              <i class="bi bi-calendar-minus text-[15px] text-theme-txt3" aria-hidden="true" />
              <span class="font-inconsolata text-label text-theme-txt3 uppercase">PERÍODO</span>
            </div>
            <div class="flex items-center gap-6">
              <div class="flex flex-col gap-0.5">
                <span class="font-inconsolata text-metadata text-theme-txt2">Início</span>
                <span class="text-body text-theme-txt-1 font-inconsolata">{{
                  formatarData(dataInicioEditada)
                }}</span>
              </div>
              <div v-if="dataFimEditada" class="flex flex-col gap-0.5">
                <span class="font-inconsolata text-metadata text-theme-txt2">Fim</span>
                <span class="text-body text-theme-txt-1 font-inconsolata">{{
                  formatarData(dataFimEditada)
                }}</span>
              </div>
            </div>
            <p v-if="depois_rotulo" class="text-label text-theme-txt2 m-0 mt-1">
              {{ depois_rotulo }}
            </p>
            <p v-if="erroData" class="erro-data text-red text-label m-0 mt-1" role="alert">
              {{ erroData }}
            </p>
          </div>

          <!-- Matrícula -->
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-1.5">
              <i class="bi bi-person-video text-[15px] text-theme-txt3" aria-hidden="true" />
              <span class="font-inconsolata text-label text-theme-txt3 uppercase"
                >MATRÍCULA</span
              >
            </div>
            <div class="flex flex-wrap items-center gap-4">
              <span v-if="matricula" class="text-body text-theme-txt-1 font-inconsolata">
                {{ matricula }}
              </span>
            </div>
          </div>
        </div>

        <!-- Coluna da Direita: Motivo / Textarea -->
        <div class="flex flex-col gap-2">
          <div class="flex flex-col gap-1">
            <span class="text-body text-theme-txt-1">MOTIVO</span>
            <span class="font-inconsolata text-label text-theme-txt3"
              >Clique na caixa de texto para alterar a descrição</span
            >
          </div>

          <div class="flex flex-col items-end gap-2">
            <textarea
              v-model="motivoEditado"
              rows="5"
              class="w-full box-border min-h-[120px] p-3 bg-theme-bg2 border border-theme-txt3 rounded-[10px] font-inconsolata text-label text-theme-txt2 resize-y focus:outline-none focus:border-highligh-color"
              aria-label="Descrição do motivo da intercorrência"
              :disabled="statusEfetivo === 'enviada' || statusEfetivo === 'aprovada'"
              @input="salvarMotivo"
              @change="salvarMotivo"
            />
          </div>
        </div>
      </div>

      <!-- Status da Solicitação (aparece somente depois do usuário pedir para abrir a solicitação) -->
      <div
        v-if="statusEfetivo === 'enviada'"
        class="status-solicitacao status-enviada flex items-center gap-3 bg-theme-bg2 px-4 py-1.5 rounded border-l-3 border-orange"
      >
        <i class="bi bi-clock-history text-orange text-[16px]" aria-hidden="true" />
        <p class="text-orange text-label m-0">
          Solicitação enviada para a análise dos supervisores!
        </p>
      </div>

      <div
        v-else-if="statusEfetivo === 'aprovada'"
        class="status-solicitacao status-aprovada flex items-center gap-3 bg-theme-bg2 px-4 py-1.5 rounded border-l-3 border-highligh-color"
      >
        <i class="bi bi-check-circle-fill text-highligh-color text-[16px]" aria-hidden="true" />
        <p class="text-highligh-color text-label m-0">Solicitação aprovada e aplicada!</p>
      </div>

      <div
        v-else-if="statusEfetivo === 'erro'"
        class="status-solicitacao status-erro flex items-center gap-3 bg-theme-bg2 px-4 py-1.5 rounded border-l-3 border-red"
      >
        <i class="bi bi-exclamation-triangle-fill text-red text-[16px]" aria-hidden="true" />
        <p class="text-red text-label m-0">{{ erro || 'Erro ao processar a solicitação.' }}</p>
      </div>

      <!-- Rodapé com Botões de Ação. Depois de enviado, o pedido segue na fila: não há mais o que confirmar ou desistir. -->
      <footer
        v-if="statusEfetivo !== 'enviada' && statusEfetivo !== 'aprovada'"
        class="flex flex-col sm:flex-row gap-5 items-center"
      >
        <button
          type="button"
          class="btn-acao btn-cancelar flex-1 w-full sm:w-auto py-3 px-5 rounded-full font-raleway text-body font-medium text-center cursor-pointer transition-colors bg-transparent border border-theme-txt2 text-theme-txt2 hover:bg-theme-txt-1/5 hover:border-theme-txt-1 hover:text-theme-txt-1"
          @click="handleCancelar"
        >
          Desistir
        </button>

        <button
          type="button"
          class="btn-acao btn-solicitar flex-1 w-full sm:w-auto py-3 px-5 rounded-full font-raleway text-body font-semibold text-center transition-all bg-highligh-color border border-highligh-color text-theme-bg1"
          :class="
            erroData ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:brightness-110'
          "
          :disabled="Boolean(erroData)"
          @click="handleSolicitar"
        >
          Confirmar
        </button>
      </footer>
    </article>
  </div>
</template>
