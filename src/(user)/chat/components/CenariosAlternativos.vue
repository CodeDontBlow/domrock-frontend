<script setup lang="ts">
import { useId } from 'vue'
import { usePerfil } from '@/composables/usePerfil'
import { formatarMoeda, formatarPercentual } from '../formatacao'
import type { CenarioAlternativo } from '../types'

const { ehAuditor } = usePerfil()

// Sem `titulo`, a lista entra direto num bloco que já tem título (o maior % que cabe, no Orçamento).
defineProps<{ cenarios: CenarioAlternativo[]; titulo?: string }>()
const emit = defineEmits<{ aplicar: [cenario: CenarioAlternativo] }>()
const idTitulo = useId()

function efeito(cenario: CenarioAlternativo): string {
  if (cenario.economia > 0) return `${formatarMoeda(cenario.economia)} a menos`
  if (cenario.economia < 0) return `${formatarMoeda(-cenario.economia)} a mais`
  return 'mesmo custo'
}
</script>

<template>
  <section
    v-if="cenarios.length"
    class="cenarios"
    :class="{ 'cenarios--sem-titulo': !titulo }"
    :aria-labelledby="titulo ? idTitulo : undefined"
    :aria-label="titulo ? undefined : 'Cenários'"
  >
    <h3 v-if="titulo" :id="idTitulo" class="cenarios-titulo">{{ titulo }}</h3>
    <ul class="cenarios-lista">
      <li v-for="cenario in cenarios" :key="cenario.tipo" class="cenario">
        <div class="cenario-texto">
          <p class="cenario-nome">{{ cenario.titulo }}</p>
          <p class="cenario-detalhe">
            Acréscimo de {{ formatarPercentual(cenario.pct_acrescimo) }}, {{ efeito(cenario) }}
          </p>
        </div>
        <div class="cenario-custo">
          <span class="cenario-valor">{{ formatarMoeda(cenario.custo_incremental) }}</span>
          <span
            v-if="cenario.cabe_no_orcamento !== null"
            class="cenario-situacao"
            :class="cenario.cabe_no_orcamento ? 'positivo' : 'negativo'"
          >
            {{ cenario.cabe_no_orcamento ? 'Cabe' : 'Não cabe' }}
          </span>
        </div>
        <button
          type="button"
          v-if="!ehAuditor"
          class="cenario-aplicar"
          :title="`Preencher o painel com: ${cenario.titulo}`"
          @click="emit('aplicar', cenario)"
        >
          Usar no painel
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.cenarios {
  margin-top: 24px;
}

.cenarios--sem-titulo,
.cenarios--sem-titulo .cenarios-lista {
  margin-top: 0;
}

.cenarios-titulo {
  color: var(--theme-txt2);
  font-size: 13px;
  font-weight: 500;
}

.cenarios-lista {
  margin-top: 8px;
  border: 1px solid color-mix(in srgb, var(--theme-txt-1) 10%, transparent);
  border-radius: 8px;
}

.cenario {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 16px;
  align-items: center;
  padding: 12px 14px;
}

.cenario + .cenario {
  border-top: 1px solid color-mix(in srgb, var(--theme-txt-1) 10%, transparent);
}

.cenario-nome {
  font-size: 14px;
  font-weight: 600;
}

.cenario-detalhe {
  margin-top: 2px;
  color: var(--theme-txt2);
  font-size: 13px;
}

.cenario-custo {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.cenario-valor {
  font-size: 15px;
  font-weight: 500;
}

.cenario-situacao {
  font-size: 12px;
}

.positivo {
  color: var(--highligh-color);
}

.negativo {
  color: var(--color-red);
}

.cenario-aplicar {
  padding: 7px 12px;
  border: 1px solid color-mix(in srgb, var(--highligh-color) 50%, transparent);
  border-radius: 6px;
  background: transparent;
  color: var(--highligh-color);
  font-family: var(--font-raleway);
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s;
}

.cenario-aplicar:hover {
  background-color: color-mix(in srgb, var(--highligh-color) 12%, transparent);
}

.cenario-aplicar:focus-visible {
  outline: 2px solid var(--highligh-color);
  outline-offset: 2px;
}

@media (max-width: 560px) {
  .cenario {
    grid-template-columns: 1fr auto;
  }

  .cenario-aplicar {
    grid-column: 1 / -1;
    justify-self: start;
  }
}
</style>
