import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useTemaStore } from '@/stores/tema'
import ConfiguracoesPage from '../Page.vue'

describe('ConfiguracoesPage', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    delete document.documentElement.dataset.theme
    delete document.documentElement.dataset.highlight
    setActivePinia(createPinia())
  })

  it('permite escolher entre dark/light mode e as cores purple, highlight-color, highlight-color e pink', async () => {
    const wrapper = mount(ConfiguracoesPage)
    const store = useTemaStore()

    expect(wrapper.find('[data-testid="tema-dark"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('[data-testid="cor-highlight-color"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('[data-testid="demo-hex"]').text()).toContain('#00b4f1')

    await wrapper.find('[data-testid="tema-light"]').trigger('click')
    await wrapper.find('[data-testid="cor-pink"]').trigger('click')

    expect(store.tema).toBe('light')
    expect(store.corDestaque).toBe('pink')
    expect(store.corDestaqueHex).toBe('#c04483')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.dataset.highlight).toBe('pink')
    expect(wrapper.find('[data-testid="tema-light"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('[data-testid="cor-pink"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('[data-testid="demo-hex"]').text()).toContain('#c04483')
    expect(wrapper.find('[data-testid="demo-hex"]').text()).toContain('#ffffff')

    await wrapper.find('[data-testid="tema-dark"]').trigger('click')
    await wrapper.find('[data-testid="cor-purple"]').trigger('click')

    expect(store.tema).toBe('dark')
    expect(store.corDestaque).toBe('purple')
    expect(store.corDestaqueHex).toBe('#9b6dff')
    expect(wrapper.find('[data-testid="demo-hex"]').text()).toContain('#9b6dff')
    expect(wrapper.find('[data-testid="demo-hex"]').text()).toContain('#141416')
  })

  it('exibe demonstrações para Tailwind, CSS puro e todas as variáveis do tema', () => {
    const wrapper = mount(ConfiguracoesPage)

    expect(wrapper.find('[data-testid="demo-tailwind"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="demo-css-puro"]').exists()).toBe(true)

    const textoHex = wrapper.find('[data-testid="demo-hex"]').text()
    for (const variavel of [
      '--highligh-color',
      '--theme-txt-1',
      '--theme-txt2',
      '--theme-txt3',
      '--theme-bg1',
      '--theme-bg2',
    ]) {
      expect(textoHex).toContain(variavel)
    }

    for (const cor of ['purple', 'highlight-color', 'highlight-color', 'pink']) {
      expect(wrapper.find(`[data-testid="cor-${cor}"]`).exists()).toBe(true)
    }
  })
})
