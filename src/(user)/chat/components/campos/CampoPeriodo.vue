<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getActivePinia } from 'pinia'
import { VueDatePicker, type PresetDate } from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { ptBR } from 'date-fns/locale'
import { useTemaStore } from '@/stores/tema'
import type { Periodo } from '../../types'

const temaStore = getActivePinia() ? useTemaStore() : null
const ehDark = computed(() => (temaStore ? temaStore.ehDark : true))

// Calendário de intervalo no lugar dos dois <input type="date"> nativos, que mostravam a data
// no formato do sistema (10/31/2025 em inglês) e não diziam quais meses existem na base.
const props = defineProps<{ modelValue: Periodo | null; faltando: boolean; idCampo: string }>()
const emit = defineEmits<{ 'update:modelValue': [valor: Periodo] }>()

// A base importada começa em julho de 2025. Datas futuras são permitidas: a campanha futura é
// calculada sobre um mês histórico de referência (ADR-006).
const PRIMEIRO_DIA = new Date(2025, 6, 1)
const MESES = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

const atalhos: PresetDate[] = [
  ...MESES.map((nome, indice) => ({
    label: `${nome}/25`,
    value: [new Date(2025, 6 + indice, 1), new Date(2025, 7 + indice, 0)],
  })),
  { label: 'Black Friday', value: [new Date(2025, 10, 24), new Date(2025, 10, 30)] },
]

function paraIntervalo(periodo: Periodo | null): string[] | null {
  const { data_inicio: inicio, data_fim: fim } = periodo ?? {}
  return inicio && fim ? [inicio, fim] : null
}

// Com auto-apply, o intervalo precisa de partialRange: false; sem isso o menu fecha no 1º clique
// (docs, "auto-apply"). O painel só recebe o período com as duas datas escolhidas.
const intervalo = ref<string[] | null>(paraIntervalo(props.modelValue))
watch(
  () => props.modelValue,
  (periodo) => {
    intervalo.value = paraIntervalo(periodo)
  },
)

function alterar(valor: string[] | null): void {
  const [inicio, fim] = valor ?? []
  if (!inicio || !fim) return
  intervalo.value = valor
  emit('update:modelValue', { data_inicio: inicio, data_fim: fim })
}
</script>

<template>
  <VueDatePicker
    :model-value="intervalo"
    class="campo-periodo"
    :class="{ 'campo-periodo--faltando': faltando }"
    :range="{ partialRange: false }"
    auto-apply
    :dark="ehDark"
    model-type="yyyy-MM-dd"
    :locale="ptBR"
    :formats="{ input: 'dd/MM/yyyy' }"
    :min-date="PRIMEIRO_DIA"
    prevent-min-max-navigation
    :start-date="intervalo?.[0] ?? PRIMEIRO_DIA"
    :preset-dates="atalhos"
    :time-config="{ enableTimePicker: false }"
    :input-attrs="{ id: idCampo, clearable: false }"
    placeholder="Escolha o período"
    @update:model-value="alterar"
  />
</template>

<style>
/* Tema do calendário nas cores do CampLana (fica fora do escopo: o menu é renderizado à parte).
   Na v14 a classe é .dp--theme-dark (a documentação ainda cita .dp__theme_dark); o :root dá
   especificidade para vencer o main.css da biblioteca, que pode carregar depois. */
:root .dp--theme-dark,
:root .dp--theme-light {
  --dp-background-color: var(--theme-bg1);
  --dp-text-color: var(--theme-txt-1);
  --dp-hover-color: color-mix(in srgb, var(--theme-txt-1) 8%, transparent);
  --dp-hover-text-color: var(--theme-txt-1);
  --dp-hover-icon-color: var(--theme-txt-1);
  --dp-primary-color: var(--highligh-color);
  --dp-primary-text-color: var(--theme-bg1);
  --dp-secondary-color: var(--theme-txt3);
  --dp-border-color: color-mix(in srgb, var(--theme-txt-1) 10%, transparent);
  --dp-menu-border-color: color-mix(in srgb, var(--theme-txt-1) 12%, transparent);
  --dp-border-color-hover: color-mix(in srgb, var(--theme-txt-1) 22%, transparent);
  --dp-border-color-focus: var(--highligh-color);
  --dp-disabled-color: transparent;
  --dp-disabled-color-text: color-mix(in srgb, var(--theme-txt-1) 24%, transparent);
  --dp-icon-color: var(--theme-txt2);
  --dp-range-between-dates-background-color: color-mix(
    in srgb,
    var(--highligh-color) 16%,
    transparent
  );
  --dp-range-between-dates-text-color: var(--theme-txt-1);
  --dp-range-between-border-color: transparent;
  --dp-font-family: var(--font-raleway);
  --dp-font-size: 14px;
  --dp-cell-size: 34px;
  --dp-border-radius: 8px;
  --dp-cell-border-radius: 6px;
  --dp-input-padding: 7px 30px 7px 12px;
}

.campo-periodo .dp__input {
  font-weight: 500;
}

.campo-periodo--faltando .dp__input {
  box-shadow: inset 0 0 0 1px var(--color-orange);
}

.campo-periodo .dp__input::placeholder {
  color: var(--color-orange);
  opacity: 0.8;
}
</style>
