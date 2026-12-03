import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ChatPage from '../Page.vue'
import { useChatStore } from '../stores/chat'
import { regraBlackFriday } from './fakes'

// auth.ts importa o router (e com ele as telas); a página só precisa do nome de quem entrou.
vi.mock('@/services/auth', () => ({ usuarioLogado: () => ({ nome: 'Gabriela' }) }))
// Sem ?campanha: a página abre na conversa que a store já tem.
vi.mock('vue-router', () => ({ useRoute: () => ({ query: {} }) }))

describe('página do chat', () => {
  it('mantém partículas e glow dentro da camada do estado vazio', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.mensagens = []

    const pagina = mount(ChatPage, {
      global: {
        plugins: [pinia],
        stubs: { Particles: { template: '<div class="topo-bg" />' } },
      },
    })

    const camada = pagina.find('.chat-page')
    expect(camada.classes()).toContain('empty-state')
    expect(camada.find('.topo-bg').exists()).toBe(true)
    expect(camada.find('.glow-backdrop').exists()).toBe(true)
  })

  it('mostra a etapa do job que o backend informa enquanto simula (A6-66)', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.mensagens = [{ id: 1, chave: 'l-1', papel: 'usuario', texto: 'Black Friday' }]
    chat.regra = regraBlackFriday()
    chat.simulando = true
    chat.etapaSimulacao = 'Na fila'

    const pagina = mount(ChatPage, { global: { plugins: [pinia] } })

    expect(pagina.find('.pensando').text()).toContain('Na fila')
  })

  it('exibe o botão Editar campanha e o aviso quando a campanha for reprovada (item 3)', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.mensagens = [{ id: 1, chave: 'l-1', papel: 'usuario', texto: 'Black Friday' }]
    chat.somenteLeitura = true
    chat.podeVoltarRascunho = true

    const spyEditar = vi.spyOn(chat, 'editarCampanhaReprovada').mockResolvedValue(undefined)

    const pagina = mount(ChatPage, { global: { plugins: [pinia] } })

    expect(pagina.text()).toContain('Esta campanha foi reprovada. Edite para voltar a conversar.')
    const botao = pagina.find('.botao-editar-campanha')
    expect(botao.exists()).toBe(true)
    expect(botao.text()).toBe('Editar campanha')
    expect(botao.attributes('disabled')).toBeUndefined()

    await botao.trigger('click')
    expect(spyEditar).toHaveBeenCalled()
  })

  it('botão Editar campanha fica desabilitado durante o carregamento da edição (item B4)', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.mensagens = [{ id: 1, chave: 'l-1', papel: 'usuario', texto: 'Black Friday' }]
    chat.somenteLeitura = true
    chat.podeVoltarRascunho = true
    chat.editandoCampanha = true

    const pagina = mount(ChatPage, { global: { plugins: [pinia] } })

    const botao = pagina.find('.botao-editar-campanha')
    expect(botao.attributes('disabled')).toBeDefined()
  })

  it('renderiza mensagem de sistema STATUS e SIMULACAO na conversa (item 5)', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.mensagens = [
      {
        id: 1,
        chave: 'b-1',
        papel: 'sistema',
        tipo: 'STATUS',
        texto: 'Reprovado por Sérgio: meta baixa',
        criada_em: '2026-10-21T14:20:00Z',
      },
      {
        id: 2,
        chave: 'b-2',
        papel: 'sistema',
        tipo: 'SIMULACAO',
        texto: 'Custo R$ 23.736,10',
        simulacao_id: 345,
        criada_em: '2026-10-21T12:59:02Z',
      },
    ]

    const spyCarregar = vi.spyOn(chat, 'carregarResultadoSimulacao').mockResolvedValue(undefined)

    const pagina = mount(ChatPage, { global: { plugins: [pinia] } })

    expect(pagina.text()).toContain('Reprovado por Sérgio: meta baixa')
    expect(pagina.text()).toContain('Custo R$ 23.736,10')
    const botaoVer = pagina.find('.botao-ver-resultado')
    expect(botaoVer.exists()).toBe(true)
    expect(botaoVer.text()).toBe('Ver resultado')

    await botaoVer.trigger('click')
    expect(spyCarregar).toHaveBeenCalledWith(345)
  })

  it('ao montar sem query com marca abertaPelaCampanha, inicia nova conversa (item B3)', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.abertaPelaCampanha = true
    chat.mensagens = [{ id: 10, chave: 'b-10', papel: 'usuario', texto: 'Campanha 12' }]
    const spyNova = vi.spyOn(chat, 'novaConversa')

    mount(ChatPage, {
      global: {
        plugins: [pinia],
        stubs: { Particles: { template: '<div class="topo-bg" />' } },
      },
    })

    expect(spyNova).toHaveBeenCalled()
  })

  it('ao montar sem query de conversa salva no próprio chat, mantém a campanha na tela (item B3)', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.abertaPelaCampanha = false
    chat.campanha = {
      id: 25,
      nome: 'Minha Campanha',
      status: 'AGUARDANDO_APROVACAO',
      versao_atual: 1,
    }
    chat.mensagens = [{ id: 1, chave: 'l-1', papel: 'usuario', texto: 'Criada no chat' }]
    const spyNova = vi.spyOn(chat, 'novaConversa')

    const pagina = mount(ChatPage, { global: { plugins: [pinia] } })

    expect(spyNova).not.toHaveBeenCalled()
    expect(pagina.text()).toContain('Criada no chat')
  })

  it('renderiza CardSolicitacaoCorrecaoBase quando mensagem possui solicitacao', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.mensagens = [
      { id: 1, chave: 'l-1', papel: 'usuario', texto: 'mudar loja' },
      {
        id: 2,
        chave: 'l-2',
        papel: 'agente',
        texto: 'Abri o ticket para você revisar.',
        solicitacao: {
          categoria: 'CORRECAO',
          tipo: 'Transferência de loja',
          matricula: 'MATRIC-38',
          competencia: '10/2025',
          antes: 'MATRIC-38 na loja 5',
          depois: 'MATRIC-38 na loja 8',
          motivo: 'Transferência aprovada',
          enviada: false,
        },
      },
    ]

    const pagina = mount(ChatPage, { global: { plugins: [pinia] } })

    expect(pagina.text()).toContain('Solicitação de Correção de Dados')
    expect(pagina.text()).toContain('MATRIC-38 na loja 5')
    expect(pagina.text()).toContain('MATRIC-38 na loja 8')
    expect(pagina.text()).toContain('Transferência de loja')
    expect(pagina.text()).toContain('MATRIC-38')
  })

  it('renderiza CardSolicitacaoIntercorrencia quando mensagem possui solicitacao com categoria INTERCORRENCIA', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const chat = useChatStore()
    chat.mensagens = [
      { id: 1, chave: 'l-1', papel: 'usuario', texto: 'ferias' },
      {
        id: 2,
        chave: 'l-2',
        papel: 'agente',
        texto: 'Abri a intercorrência.',
        solicitacao: {
          categoria: 'INTERCORRENCIA',
          tipo: 'FERIAS',
          tipo_rotulo: 'Férias',
          matricula: 'MATRIC-12',
          competencia: '2025-12',
          depois: { data_inicio: '2025-12-01', data_fim: '2025-12-15' },
          depois_rotulo: 'Férias de 01/12/2025 a 15/12/2025',
          motivo: 'Férias programadas',
          status: 'rascunho',
        },
      },
    ]

    const pagina = mount(ChatPage, { global: { plugins: [pinia] } })

    expect(pagina.text()).toContain('Solicitação de Abertura de Intercorrência')
    expect(pagina.text()).toContain('Férias')
    expect(pagina.text()).toContain('MATRIC-12')
    expect(pagina.text()).toContain('01/12/2025')
    expect(pagina.text()).toContain('15/12/2025')
  })
})
