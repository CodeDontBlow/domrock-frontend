<script setup lang="ts">
import { computed } from 'vue'
import { useStatusCampanha, type EtiquetaVigencia } from '../useStatusCampanha'
import type { StatusCampanha } from '../../campanha/types'

const props = defineProps<{
  status: StatusCampanha
  vigencia?: EtiquetaVigencia | null
}>()

const { descreverStatus } = useStatusCampanha()
// computed: depois de uma ação (ex.: Editar) o status muda e a etiqueta acompanha.
const desc = computed(() => descreverStatus(props.status))
</script>

<template>
  <span class="etiqueta-grupo">
    <span class="etiqueta" :class="desc.cor">
      <i :class="desc.icone" aria-hidden="true" />
      {{ desc.label }}
    </span>
    <span
      v-if="vigencia"
      class="etiqueta etiqueta--vigencia"
      :class="vigencia === 'Vigente' ? 'etiqueta--vigente' : 'etiqueta--encerrada'"
    >
      {{ vigencia }}
    </span>
  </span>
</template>

<style scoped>
.etiqueta-grupo {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.etiqueta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  font-family: var(--font-raleway);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}

.status--rascunho {
  background-color: color-mix(in srgb, var(--theme-txt2) 15%);
  color: var(--theme-txt2);
}

.status--aguardando {
  background-color: color-mix(in srgb, var(--color-orange) 15%);
  color: var(--color-orange);
}

.status--aprovada {
  background-color: color-mix(in srgb, var(--highlight-color) 15%);
  color: var(--highlight-color);
}

.status--reprovada {
  background-color: color-mix(in srgb, var(--color-red) 15%);
  color: var(--color-red);
}

.status--arquivada {
  background-color: color-mix(in srgb, var(--theme-txt3) 15%);
  color: var(--theme-txt3);
}

.etiqueta--vigencia {
  font-size: 11px;
  font-weight: 500;
}

.etiqueta--vigente {
  background-color: color-mix(in srgb, var(--highlight-color) 30%);
  color: var(--highlight-color);
}

.etiqueta--encerrada {
  background-color: color-mix(in srgb, var(--theme-txt3) 15%);
  color: var(--theme-txt3);
}
</style>
