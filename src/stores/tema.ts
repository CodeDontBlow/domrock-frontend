import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export type ModoTema = 'dark' | 'light'
export type CorDestaque = 'purple' | 'blue' | 'green' | 'pink'

export const MODOS_TEMA: readonly ModoTema[] = ['dark', 'light'] as const
export const CORES_DESTAQUE: readonly CorDestaque[] = ['purple', 'blue', 'green', 'pink'] as const

const CHAVE_TEMA = 'tema'
const CHAVE_COR_DESTAQUE = 'cor_destaque'

export interface PaletaTema {
  'theme-bg1': string
  'theme-bg2': string
  'theme-txt-1': string
  'theme-txt2': string
  'theme-txt3': string
  highlights: Record<CorDestaque, string>
}

export interface CoresTemaHex {
  'highligh-color': string
  'theme-txt-1': string
  'theme-txt2': string
  'theme-txt3': string
  'theme-bg1': string
  'theme-bg2': string
}

/** Valores hex espelhados exatamente de src/assets/global.css para uso programático em JS/TS. */
export const PALETA_TEMAS: Record<ModoTema, PaletaTema> = {
  light: {
    'theme-bg1': '#ffffff',
    'theme-bg2': '#f1f2f4',
    'theme-txt-1': '#111214',
    'theme-txt2': '#5d6169',
    'theme-txt3': '#7a7f87',
    highlights: {
      purple: '#6f42c1',
      blue: '#008fc2',
      green: '#398a49',
      pink: '#c04483',
    },
  },
  dark: {
    'theme-bg1': '#141416',
    'theme-bg2': '#1b1c1e',
    'theme-txt-1': '#f1f3f5',
    'theme-txt2': '#a9adb5',
    'theme-txt3': '#747981',
    highlights: {
      purple: '#9b6dff',
      blue: '#00b4f1',
      green: '#64c073',
      pink: '#f06eae',
    },
  },
}

function lerDoStorage(chave: string): string | null {
  try {
    return localStorage.getItem(chave)
  } catch {
    return null
  }
}

function salvarNoStorage(chave: string, valor: string): void {
  try {
    localStorage.setItem(chave, valor)
  } catch {
    // Ignorar indisponibilidade de localStorage (ex.: modo privado estrito)
  }
}

export function lerTemaSalvo(): ModoTema {
  const salvo = lerDoStorage(CHAVE_TEMA)
  return salvo && MODOS_TEMA.includes(salvo as ModoTema) ? (salvo as ModoTema) : 'dark'
}

export function lerCorDestaqueSalva(): CorDestaque {
  const salva = lerDoStorage(CHAVE_COR_DESTAQUE)
  return salva && CORES_DESTAQUE.includes(salva as CorDestaque)
    ? (salva as CorDestaque)
    : 'blue'
}

export function aplicarTemaNoDom(modo: ModoTema, cor: CorDestaque): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('dark', modo === 'dark')
  root.dataset.theme = modo
  root.dataset.highlight = cor
}

/**
 * Store global de tema e cor de destaque (padrão Pinia).
 * Controla as variáveis CSS (--highligh-color, --theme-txt-1, --theme-txt2, --theme-txt3,
 * --theme-bg1, --theme-bg2), suas classes Tailwind e retorna os códigos hex quando necessário.
 */
export const useTemaStore = defineStore('tema', () => {
  const tema = ref<ModoTema>(lerTemaSalvo())
  const corDestaque = ref<CorDestaque>(lerCorDestaqueSalva())

  const ehDark = computed(() => tema.value === 'dark')
  const ehLight = computed(() => tema.value === 'light')

  /** Código hex da cor de destaque ativa no tema atual. */
  const corDestaqueHex = computed(() => PALETA_TEMAS[tema.value].highlights[corDestaque.value])

  /** Mapa com o código hex de todas as variáveis semânticas do tema ativo. */
  const coresHex = computed<CoresTemaHex>(() => {
    const paleta = PALETA_TEMAS[tema.value]
    return {
      'highligh-color': paleta.highlights[corDestaque.value],
      'theme-txt-1': paleta['theme-txt-1'],
      'theme-txt2': paleta['theme-txt2'],
      'theme-txt3': paleta['theme-txt3'],
      'theme-bg1': paleta['theme-bg1'],
      'theme-bg2': paleta['theme-bg2'],
    }
  })

  function obterHexCor(cor: CorDestaque = corDestaque.value, modo: ModoTema = tema.value): string {
    return PALETA_TEMAS[modo].highlights[cor]
  }

  function sincronizar(novoTema: ModoTema, novaCor: CorDestaque): void {
    salvarNoStorage(CHAVE_TEMA, novoTema)
    salvarNoStorage(CHAVE_COR_DESTAQUE, novaCor)
    aplicarTemaNoDom(novoTema, novaCor)
  }

  function definirTema(novoTema: ModoTema): void {
    tema.value = novoTema
    sincronizar(novoTema, corDestaque.value)
  }

  function alternarTema(): void {
    definirTema(tema.value === 'dark' ? 'light' : 'dark')
  }

  function definirCorDestaque(novaCor: CorDestaque): void {
    corDestaque.value = novaCor
    sincronizar(tema.value, novaCor)
  }

  function inicializar(): void {
    tema.value = lerTemaSalvo()
    corDestaque.value = lerCorDestaqueSalva()
    aplicarTemaNoDom(tema.value, corDestaque.value)
  }

  aplicarTemaNoDom(tema.value, corDestaque.value)

  watch([tema, corDestaque], ([novoTema, novaCor]) => {
    sincronizar(novoTema, novaCor)
  })

  return {
    tema,
    corDestaque,
    ehDark,
    ehLight,
    corDestaqueHex,
    coresHex,
    obterHexCor,
    definirTema,
    alternarTema,
    definirCorDestaque,
    inicializar,
  }
})
