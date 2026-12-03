<script setup lang="ts">
import { usePerfil } from '@/composables/usePerfil'
import { configAcao } from '../acoes'
import type { AcaoCampanha, StatusCampanha } from '../../campanha/types'

const { ehAuditor } = usePerfil()

defineProps<{
  /** As `acoes` da Campanha (contrato 5.2): um botão por item, na ordem do backend. */
  acoes: AcaoCampanha[]
  status: StatusCampanha
  agindo: boolean
}>()

const emit = defineEmits<{
  acao: [acao: AcaoCampanha]
}>()
</script>

<template>
  <div v-if="!ehAuditor" class="botoes-campanha">
    <button
      v-for="acao in acoes"
      :key="acao"
      type="button"
      class="btn"
      :class="`btn--${configAcao(acao).variante}`"
      :disabled="agindo"
      @click="emit('acao', acao)"
    >
      <i :class="configAcao(acao).icone" aria-hidden="true" />
      {{ configAcao(acao).label }}
    </button>
    <!-- Sem rota até o A6-88 (cancelamento): o botão fica e não faz nada (decisão do PO, 26/10). -->
    <button v-if="status === 'APROVADA'" type="button" class="btn btn--perigo">
      <i class="bi bi-x-circle" aria-hidden="true" />
      Solicitar cancelamento
    </button>
  </div>
</template>

<style scoped>
.botoes-campanha {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: none;
  border-radius: 6px;
  font-family: var(--font-raleway);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
  white-space: nowrap;
}

.btn--primario {
  background-color: var(--highligh-color);
  color: var(--theme-bg1);
}

.btn--secundario {
  background-color: color-mix(in srgb, var(--theme-txt1) 15%);
  color: var(--theme-txt1);
}

.btn--perigo {
  background-color: color-mix(in srgb, var(--color-red) 15%);
  color: var(--color-red);
}

.btn:disabled {
  background-color: color-mix(in srgb, var(--theme-txt3) 15%);
  color: var(--theme-txt3);
  cursor: not-allowed;
}

.btn:not(:disabled):hover {
  opacity: 0.85;
}

.btn:focus-visible {
  outline: 2px solid var(--highligh-color);
  outline-offset: 2px;
}
</style>
