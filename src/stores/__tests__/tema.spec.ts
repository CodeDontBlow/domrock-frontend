import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { PALETA_TEMAS, useTemaStore, type CorDestaque, type ModoTema } from '../tema'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
  delete document.documentElement.dataset.theme
  delete document.documentElement.dataset.highlight
  setActivePinia(createPinia())
})

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('useTemaStore', () => {
  it('inicia em dark mode e cor highlight-color por padrão e sincroniza o DOM', () => {
    const store = useTemaStore()

    expect(store.tema).toBe('dark')
    expect(store.corDestaque).toBe('highlight-color')
    expect(store.ehDark).toBe(true)
    expect(store.ehLight).toBe(false)
    expect(store.corDestaqueHex).toBe('#00b4f1')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.dataset.highlight).toBe('highlight-color')
  })

  it('alterna entre dark e light mode atualizando DOM, localStorage e cores hex', () => {
    const store = useTemaStore()

    store.definirTema('light')

    expect(store.tema).toBe('light')
    expect(store.ehLight).toBe(true)
    expect(store.ehDark).toBe(false)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('tema')).toBe('light')
    expect(store.coresHex).toEqual({
      'highligh-color': '#008fc2',
      'theme-txt-1': '#111214',
      'theme-txt2': '#5d6169',
      'theme-txt3': '#7a7f87',
      'theme-bg1': '#ffffff',
      'theme-bg2': '#f1f2f4',
    })

    store.alternarTema()

    expect(store.tema).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(store.coresHex).toEqual({
      'highligh-color': '#00b4f1',
      'theme-txt-1': '#f1f3f5',
      'theme-txt2': '#a9adb5',
      'theme-txt3': '#747981',
      'theme-bg1': '#141416',
      'theme-bg2': '#1b1c1e',
    })
  })

  it.each<[ModoTema, CorDestaque, string]>([
    ['light', 'purple', '#6f42c1'],
    ['light', 'highlight-color', '#008fc2'],
    ['light', 'highlight-color', '#398a49'],
    ['light', 'pink', '#c04483'],
    ['dark', 'purple', '#9b6dff'],
    ['dark', 'highlight-color', '#00b4f1'],
    ['dark', 'highlight-color', '#64c073'],
    ['dark', 'pink', '#f06eae'],
  ])('retorna o hex correto (%s + %s = %s)', (modo, cor, hexEsperado) => {
    const store = useTemaStore()

    store.definirTema(modo)
    store.definirCorDestaque(cor)

    expect(store.corDestaqueHex).toBe(hexEsperado)
    expect(store.coresHex['highligh-color']).toBe(hexEsperado)
    expect(store.obterHexCor(cor, modo)).toBe(hexEsperado)
    expect(PALETA_TEMAS[modo].highlights[cor]).toBe(hexEsperado)
    expect(document.documentElement.dataset.highlight).toBe(cor)
  })

  it('restaura valores salvos válidos do localStorage e ignora inválidos', () => {
    localStorage.setItem('tema', 'light')
    localStorage.setItem('cor_destaque', 'pink')
    setActivePinia(createPinia())

    const storeValida = useTemaStore()
    expect(storeValida.tema).toBe('light')
    expect(storeValida.corDestaque).toBe('pink')

    localStorage.setItem('tema', 'invalido')
    localStorage.setItem('cor_destaque', 'neon')
    setActivePinia(createPinia())

    const storeFallback = useTemaStore()
    expect(storeFallback.tema).toBe('dark')
    expect(storeFallback.corDestaque).toBe('highlight-color')
  })

  it('não falha quando o localStorage está indisponível', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    setActivePinia(createPinia())

    const store = useTemaStore()
    store.definirTema('light')
    store.definirCorDestaque('highlight-color')

    expect(store.tema).toBe('light')
    expect(store.corDestaque).toBe('highlight-color')
    expect(store.corDestaqueHex).toBe('#398a49')
  })
})
