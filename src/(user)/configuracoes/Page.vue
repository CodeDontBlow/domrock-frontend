<script setup lang="ts">
import { storeToRefs } from 'pinia'
import {
  useTemaStore,
  type CorDestaque,
  type ModoTema,
} from '@/stores/tema'

const temaStore = useTemaStore()
const { tema, corDestaque, corDestaqueHex, coresHex } = storeToRefs(temaStore)

const opcoesTema: Array<{
  valor: ModoTema
  titulo: string
  descricao: string
  icone: string
}> = [
  {
    valor: 'dark',
    titulo: 'Dark mode',
    descricao: 'Fundo escuro com menor fadiga visual',
    icone: 'bi bi-moon-stars',
  },
  {
    valor: 'light',
    titulo: 'Light mode',
    descricao: 'Fundo claro com alto contraste diurno',
    icone: 'bi bi-sun',
  },
]

const opcoesCores: Array<{
  valor: CorDestaque
  nome: string
}> = [
  { valor: 'purple', nome: 'Purple' },
  { valor: 'blue', nome: 'Blue' },
  { valor: 'green', nome: 'Green' },
  { valor: 'pink', nome: 'Pink' },
]

const tokensExibidos: Array<{
  variavel: keyof typeof coresHex.value
  descricao: string
  tailwindExemplo: string
}> = [
  {
    variavel: 'highligh-color',
    descricao: 'Cor de destaque ativa no tema',
    tailwindExemplo: 'bg-highligh-color / text-highligh-color',
  },
  {
    variavel: 'theme-bg1',
    descricao: 'Fundo principal da página',
    tailwindExemplo: 'bg-theme-bg1',
  },
  {
    variavel: 'theme-bg2',
    descricao: 'Fundo secundário (cards, painéis)',
    tailwindExemplo: 'bg-theme-bg2',
  },
  {
    variavel: 'theme-txt-1',
    descricao: 'Texto primário de maior contraste',
    tailwindExemplo: 'text-theme-txt-1',
  },
  {
    variavel: 'theme-txt2',
    descricao: 'Texto secundário e subtítulos',
    tailwindExemplo: 'text-theme-txt2',
  },
  {
    variavel: 'theme-txt3',
    descricao: 'Texto terciário, metadados e rótulos',
    tailwindExemplo: 'text-theme-txt3',
  },
]
</script>

<template>
  <section
    class="min-h-screen w-full bg-theme-bg1 px-4 py-10 font-raleway text-theme-txt-1 transition-colors duration-200 lg:px-24 lg:py-16"
  >
    <div class="mx-auto flex max-w-5xl flex-col gap-10">
      <header class="flex flex-col gap-2 border-b border-theme-txt3/25 pb-6">
        <span
          class="font-inconsolata text-label uppercase tracking-wider text-highligh-color"
        >
          Aparência &amp; Tema Global
        </span>
        <h1 class="font-forum text-[44px] leading-11 text-theme-txt-1">Configurações</h1>
        <p class="text-body text-theme-txt2">
          Escolha o tema de exibição e a cor de destaque utilizados globalmente via CSS puro,
          Tailwind e código hexadecimal.
        </p>
      </header>

      <!-- Seletores de Tema e Cor de Destaque -->
      <div class="grid gap-6 md:grid-cols-2">
        <!-- Seletor de Tema -->
        <div
          class="flex flex-col gap-4 rounded-[10px] border border-theme-txt3/25 bg-theme-bg2 p-6"
        >
          <div>
            <h2 class="text-header-3 font-semibold text-theme-txt-1">Tema do site</h2>
            <p class="mt-1 text-label text-theme-txt2">
              Cada tema possui sua própria definição de cores de fundo, texto e destaque.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3" role="group" aria-label="Selecionar tema">
            <button
              v-for="opcao in opcoesTema"
              :key="opcao.valor"
              type="button"
              :data-testid="`tema-${opcao.valor}`"
              :aria-pressed="tema === opcao.valor"
              class="flex cursor-pointer flex-col items-start gap-2 rounded-[8px] border p-4 text-left transition-colors"
              :class="
                tema === opcao.valor
                  ? 'border-highligh-color bg-highligh-color/15 text-theme-txt-1'
                  : 'border-theme-txt3/25 bg-theme-bg1 text-theme-txt2 hover:border-theme-txt3/60'
              "
              @click="temaStore.definirTema(opcao.valor)"
            >
              <div class="flex w-full items-center justify-between">
                <i
                  :class="[
                    opcao.icone,
                    tema === opcao.valor ? 'text-highligh-color' : 'text-theme-txt2',
                  ]"
                  class="text-[18px]"
                  aria-hidden="true"
                />
                <i
                  v-if="tema === opcao.valor"
                  class="bi bi-check-circle-fill text-highligh-color"
                  aria-hidden="true"
                />
              </div>
              <span class="font-semibold text-theme-txt-1">{{ opcao.titulo }}</span>
              <span class="text-metadata leading-4 text-theme-txt3">{{ opcao.descricao }}</span>
            </button>
          </div>
        </div>

        <!-- Seletor de Cor de Destaque -->
        <div
          class="flex flex-col gap-4 rounded-[10px] border border-theme-txt3/25 bg-theme-bg2 p-6"
        >
          <div>
            <h2 class="text-header-3 font-semibold text-theme-txt-1">Cor de destaque</h2>
            <p class="mt-1 text-label text-theme-txt2">
              Selecione entre purple, highlight-color, highlight-color e pink para o destaque principal.
            </p>
          </div>

          <div
            class="grid grid-cols-2 gap-3"
            role="group"
            aria-label="Selecionar cor de destaque"
          >
            <button
              v-for="cor in opcoesCores"
              :key="cor.valor"
              type="button"
              :data-testid="`cor-${cor.valor}`"
              :aria-pressed="corDestaque === cor.valor"
              class="flex cursor-pointer items-center gap-3 rounded-[8px] border p-3.5 text-left transition-colors"
              :class="
                corDestaque === cor.valor
                  ? 'border-highligh-color bg-highligh-color/15'
                  : 'border-theme-txt3/25 bg-theme-bg1 hover:border-theme-txt3/60'
              "
              @click="temaStore.definirCorDestaque(cor.valor)"
            >
              <span
                class="h-6 w-6 shrink-0 rounded-full border border-theme-txt3/30"
                :style="{ backgroundColor: temaStore.obterHexCor(cor.valor) }"
                aria-hidden="true"
              />
              <div class="flex min-w-0 flex-1 flex-col">
                <span class="font-semibold text-theme-txt-1">{{ cor.nome }}</span>
                <span class="font-inconsolata text-metadata text-theme-txt3">
                  {{ temaStore.obterHexCor(cor.valor) }}
                </span>
              </div>
              <i
                v-if="corDestaque === cor.valor"
                class="bi bi-check2 text-[18px] text-highligh-color"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- Demonstração: Tailwind + CSS Puro + Hex -->
      <div class="flex flex-col gap-6">
        <div>
          <h2 class="text-header-2 font-semibold text-theme-txt-1">
            Demonstração das variáveis de tema
          </h2>
          <p class="mt-1 text-body text-theme-txt2">
            Estado atual:
            <strong class="font-semibold text-theme-txt-1">{{ tema }}</strong> ·
            <strong class="font-semibold text-highligh-color">{{ corDestaque }}</strong>
            (<code class="font-source-code-pro text-code text-theme-txt2">{{
              corDestaqueHex
            }}</code
            >)
          </p>
        </div>

        <div class="grid gap-6 md:grid-cols-2">
          <!-- Demonstração Tailwind -->
          <article
            data-testid="demo-tailwind"
            class="flex flex-col justify-between gap-4 rounded-[10px] border border-highligh-color/40 bg-theme-bg2 p-6"
          >
            <div class="flex flex-col gap-2">
              <span
                class="w-fit rounded-full bg-highligh-color/15 px-3 py-1 font-inconsolata text-metadata font-semibold text-highligh-color"
              >
                Via Tailwind CSS
              </span>
              <h3 class="text-header-3 font-semibold text-theme-txt-1">
                Texto primário (text-theme-txt-1)
              </h3>
              <p class="text-body text-theme-txt2">
                Texto secundário (text-theme-txt2) sobre superfície secundária (bg-theme-bg2).
              </p>
              <p class="font-inconsolata text-label text-theme-txt3">
                Metadado terciário (text-theme-txt3)
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-3 pt-2">
              <span
                class="rounded-[5px] bg-highligh-color px-4 py-2 text-label font-semibold text-theme-bg1"
              >
                bg-highligh-color
              </span>
              <span
                class="rounded-[5px] border border-highligh-color px-4 py-2 text-label font-semibold text-highligh-color"
              >
                border-highligh-color
              </span>
            </div>
          </article>

          <!-- Demonstração CSS Puro -->
          <article data-testid="demo-css-puro" class="demo-css-card">
            <div class="demo-css-card__conteudo">
              <span class="demo-css-badge">Via CSS puro</span>
              <h3 class="demo-css-titulo">Texto primário (--theme-txt-1)</h3>
              <p class="demo-css-subtitulo">
                Texto secundário (--theme-txt2) sobre fundo (--theme-bg2).
              </p>
              <p class="demo-css-meta">Metadado terciário (--theme-txt3)</p>
            </div>

            <div class="demo-css-acoes">
              <span class="demo-css-btn-cheio">var(--highligh-color)</span>
              <span class="demo-css-btn-contorno">Borda em destaque</span>
            </div>
          </article>
        </div>

        <!-- Tabela com códigos Hex retornados pelo estado global -->
        <div
          class="overflow-hidden rounded-[10px] border border-theme-txt3/25 bg-theme-bg2"
          data-testid="demo-hex"
        >
          <div
            class="flex flex-wrap items-center justify-between gap-2 border-b border-theme-txt3/25 px-6 py-4"
          >
            <div>
              <h3 class="text-highlight-1 font-semibold text-theme-txt-1">
                Códigos hex retornados pela store global
              </h3>
              <p class="mt-0.5 text-label text-theme-txt3">
                Acessível via <code class="font-source-code-pro">useTemaStore().coresHex</code> e
                <code class="font-source-code-pro">corDestaqueHex</code>
              </p>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="inline-block h-4 w-4 rounded-full border border-theme-txt3/30"
                :style="{ backgroundColor: corDestaqueHex }"
                aria-hidden="true"
              />
              <code class="font-source-code-pro text-code font-semibold text-highligh-color">
                {{ corDestaqueHex }}
              </code>
            </div>
          </div>

          <div class="divide-y divide-theme-txt3/15">
            <div
              v-for="item in tokensExibidos"
              :key="item.variavel"
              class="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
            >
              <div class="flex items-center gap-3">
                <span
                  class="h-5 w-5 shrink-0 rounded border border-theme-txt3/30"
                  :style="{ backgroundColor: coresHex[item.variavel] }"
                  aria-hidden="true"
                />
                <div>
                  <code class="font-source-code-pro text-code font-semibold text-theme-txt-1">
                    --{{ item.variavel }}
                  </code>
                  <p class="text-metadata text-theme-txt3">{{ item.descricao }}</p>
                </div>
              </div>

              <div class="flex items-center gap-4">
                <span class="hidden font-inconsolata text-metadata text-theme-txt2 sm:inline">
                  {{ item.tailwindExemplo }}
                </span>
                <code
                  class="rounded bg-theme-bg1 px-2.5 py-1 font-source-code-pro text-code text-theme-txt-1"
                >
                  {{ coresHex[item.variavel] }}
                </code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.demo-css-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  border-radius: 10px;
  background-color: var(--theme-bg2);
  border: 1px solid var(--highligh-color);
}

.demo-css-card__conteudo {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-css-badge {
  width: fit-content;
  padding: 4px 12px;
  border-radius: 9999px;
  font-family: var(--font-inconsolata);
  font-size: 12px;
  font-weight: 600;
  color: var(--theme-bg1);
  background-color: var(--highligh-color);
}

.demo-css-titulo {
  font-size: 20px;
  line-height: 22px;
  font-weight: 600;
  color: var(--theme-txt-1);
}

.demo-css-subtitulo {
  font-size: 16px;
  line-height: 20px;
  color: var(--theme-txt2);
}

.demo-css-meta {
  font-family: var(--font-inconsolata);
  font-size: 14px;
  line-height: 15px;
  color: var(--theme-txt3);
}

.demo-css-acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 8px;
}

.demo-css-btn-cheio {
  padding: 8px 16px;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 600;
  background-color: var(--highligh-color);
  color: var(--theme-bg1);
}

.demo-css-btn-contorno {
  padding: 8px 16px;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 600;
  border: 1px solid var(--highligh-color);
  color: var(--highligh-color);
}
</style>
