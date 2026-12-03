<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { usuarioLogado } from '@/services/auth'
import Input from './components/Input.vue'
import SpeechBubble from './components/SpeechBubble.vue'
import MensagemSistema from './components/MensagemSistema.vue'
import ParametrosPanel from './components/ParametrosPanel.vue'
import ResultadoSimulacao from './components/ResultadoSimulacao.vue'
import FerramentasDropdown from './components/FerramentasDropdown.vue'
import ChatHeader from './components/ChatHeader.vue'
import CompartilharCampanhaModal from './components/CompartilharCampanhaModal.vue'
import CartaoPedido from './components/CartaoPedido.vue'
import { montarConferencia } from './conferencia'
import { useChatStore } from './stores/chat'
import { useTemaStore } from '@/stores/tema'
import Particles from '@/(auth)/login/components/Particles.vue'
import { logosFull } from '@/assets/logos'

const temaStore = useTemaStore()
const { corDestaque, corDestaqueHex, coresHex } = storeToRefs(temaStore)
const logoFull = computed(() => logosFull[corDestaque.value])
const corBrilho = computed(() => temaStore.obterHexCor(corDestaque.value, 'dark'))
const chat = useChatStore()
const {
  mensagens,
  regra,
  aguardandoLana,
  simulando,
  etapaSimulacao,
  camposVazios,
  podeSimular,
  etapaAprovacao,
  ocupado,
  somenteLeitura,
  podeVoltarRascunho,
  editandoCampanha,
  simulacoesCarregando,
  campanha,
  dataInicio,
  erroEnvio,
  ultimoResultado,
} = storeToRefs(chat)
const rota = useRoute()

// Resumo e conflitos para conferência antes de submeter a campanha (A6-75).
const conferencia = computed(() =>
  regra.value ? montarConferencia(regra.value, ultimoResultado.value) : null,
)

const campanhaNaQuery = computed(() => {
  const c = rota.query.campanha
  return c ? String(c) : null
})

watch(
  campanhaNaQuery,
  async (nova, antiga) => {
    if (nova) {
      const id = Number(nova)
      if (Number.isInteger(id)) await chat.abrirCampanha(id)
    } else if (antiga || chat.abertaPelaCampanha) {
      chat.novaConversa()
    } else {
      await chat.restaurarSessaoSeVazio()
    }
  },
  { immediate: true },
)

const modalCompartilharAberto = ref(false)

function abrirCompartilhar(): void {
  modalCompartilharAberto.value = true
}

watch(
  () => somenteLeitura.value,
  (leitura) => {
    if (leitura) modalCompartilharAberto.value = false
  },
)

const fimDaConversa = ref<HTMLElement | null>(null)



// MENSAGENS INICIAIS DA LANA
const primeiroNome = (usuarioLogado()?.nome ?? '').trim().split(/\s+/)[0] ?? ''
type PeriodoDia = 'manha' | 'tarde' | 'noite' | 'madrugada'
type MensagemBoasVindas =
  | {
      texto: string
      periodos?: PeriodoDia[]
      usaNome: false
      usaHorario: boolean
    }
  | {
      texto: (nome: string) => string
      periodos?: PeriodoDia[]
      usaNome: true
      usaHorario: boolean
    }

// SAUDAÇÕES
const saudacoes: MensagemBoasVindas[] = [
  { texto: 'Boas-vindas', usaNome: false, usaHorario: false },
  { texto: 'Olá de novo', usaNome: false, usaHorario: false },
  { texto: 'Ideia na área!', usaNome: false, usaHorario: false },
  { texto: (nome) => `${nome} na área!`, usaNome: true, usaHorario: false },
  { texto: (nome) => `Olá, ${nome}`, usaNome: true, usaHorario: false },
  { texto: (nome) => `${nome} retorna!`, usaNome: true, usaHorario: false },
  { texto: (nome) => `Boas-vindas, ${nome}`, usaNome: true, usaHorario: false },
  { texto: (nome) => `Olha só, ${nome}!`, usaNome: true, usaHorario: false },
  { texto: 'Bom dia', periodos: ['manha'], usaNome: false, usaHorario: true },
  { texto: 'Inspiração Matinal', periodos: ['manha'], usaNome: false, usaHorario: true },
  { texto: (nome) => `Bom dia, ${nome}!`, periodos: ['manha'], usaNome: true, usaHorario: true },
  { texto: (nome) => `Logo cedo, ${nome}?`, periodos: ['manha'], usaNome: true, usaHorario: true },
  { texto: 'Boa tarde', periodos: ['tarde'], usaNome: false, usaHorario: true },
  { texto: 'Tarde de campanhas?', periodos: ['tarde'], usaNome: false, usaHorario: true },
  { texto: (nome) => `Boa tarde, ${nome}!`, periodos: ['tarde'], usaNome: true, usaHorario: true },
  { texto: (nome) => `Tarde produtiva, ${nome}?`, periodos: ['tarde'], usaNome: true, usaHorario: true },
  { texto: 'Boa noite', periodos: ['noite'], usaNome: false, usaHorario: true },
  { texto: 'Hora extra', periodos: ['noite'], usaNome: false, usaHorario: true },
  { texto: 'Saideira?', periodos: ['noite'], usaNome: false, usaHorario: true },
  { texto: 'Pensamentos Noturnos', periodos: ['noite', 'madrugada'], usaNome: false, usaHorario: true },
  { texto: (nome) => `Boa noite, ${nome}!`, periodos: ['noite'], usaNome: true, usaHorario: true },
  { texto: `Ainda por aqui?`, periodos: ['noite', 'madrugada'], usaNome: false, usaHorario: true },
]

// FRASES INICIAIS
const frasesIniciais: MensagemBoasVindas[] = [
  { texto: 'Estou pronta para simular!', usaNome: false, usaHorario: false },
  { texto: 'De volta ao trabalho!', usaNome: false, usaHorario: false },
  { texto: 'Tudo pronto por aqui, e aí?', usaNome: false, usaHorario: false },
  { texto: 'Tem alguma comissão por aí?', usaNome: false, usaHorario: false },
  { texto: 'Tem alguma campanha por aí?', usaNome: false, usaHorario: false },
  { texto: 'Sinto cheiro de... campanha?!', usaNome: false, usaHorario: false },
  { texto: 'É só falar, o resto é comigo!', usaNome: false, usaHorario: false },
  { texto: 'Pode deixar que eu simulo!', usaNome: false, usaHorario: false },
  { texto: 'O que tem em mente?', usaNome: false, usaHorario: false },
  { texto: 'Planejando a campanha do mês?', usaNome: false, usaHorario: false },
  { texto: 'Por onde começamos?', usaNome: false, usaHorario: false },
  { texto: 'Tudo pronto? Vamos!', usaNome: false, usaHorario: false },
  { texto: 'Qual campanha vamos simular hoje?', usaNome: false, usaHorario: false },
  { texto: 'Me conte o que quer criar e simular!', usaNome: false, usaHorario: false },
  { texto: 'Descreva sua campanha e vamos começar!', usaNome: false, usaHorario: false },
  { texto: 'Conta sua ideia, tintim por tintim!', usaNome: false, usaHorario: false },
  { texto: 'Ativando meus processos para simular sua campanha!', usaNome: false, usaHorario: false },
  { texto: 'Sou Lana! Assistente do gerente', usaNome: false, usaHorario: false },                              // The Office (cargo do Dwight)
  { texto: 'Sou Lana! Gerente assistente', usaNome: false, usaHorario: false },                                 // The Office (cargo do Dwight)
  { texto: 'Elementar, meu caro vendedor!', usaNome: false, usaHorario: false },                                // Sherlock Homes (Elementar, meu caro Watson)
  { texto: 'Vendedores, avante!', usaNome: false, usaHorario: false },                                          // Vingadores (Vingadores, avante!)
  { texto: 'Com grandes metas, vêm grandes campanhas!', usaNome: false, usaHorario: false },                    // Homem Aranha (Grandes poderes vem grandes responsabilidades)
  { texto: 'Todas as minhas simulações são friamente calculadas!' , usaNome: false, usaHorario: false},                 // Chapolin (Todos os meus movimentos são friamente calculados)
  { texto: `Que a Lana esteja com você!`, usaNome: false, usaHorario: false },                                  // Star Wats (Que a força esteja com você)
  { texto: (nome) => `${nome}... eu sou sua assistente`, usaNome: true, usaHorario: false },                      // Star Wats (Luke, eu sou seu pai)
  { texto: (nome) => `Qual a maior meta de todas, ${nome}?`, usaNome: true, usaHorario: false },                 // Enigma do Medo (Qual o maior medo de todos, Veríssimo?)
  { texto: 'Que noite ótima para ter uma ideia!', periodos: ['noite'], usaNome: false, usaHorario: true },      // Castlevania (What a horrible night to have a curse)
  { texto: (nome) => `Quando quiser simular, ${nome}!`, usaNome: true, usaHorario: false },
  { texto: (nome) => `Estou pronta para simular com você, ${nome}!`, usaNome: true, usaHorario: false },
  { texto: (nome) => `Qual campanha vamos criar, ${nome}?`, usaNome: true, usaHorario: false },
  { texto: (nome) => `Me diga qual a sua ideia, ${nome}!`, usaNome: true, usaHorario: false },
  { texto: 'Um café e uma campanha!', periodos: ['manha', 'tarde'], usaNome: false, usaHorario: true },
  { texto: 'Dia novo, meta nova!', periodos: ['manha', 'madrugada'], usaNome: false, usaHorario: true },
  { texto: 'Mais um dia, mais uma campanha', periodos: ['manha', 'madrugada'], usaNome: false, usaHorario: true },
  { texto: 'Me vê uma ótima ideia para almoço, por favor!', periodos: ['manha'], usaNome: false, usaHorario: true },
  { texto: 'Uma bela tarde para simular!', periodos: ['tarde'], usaNome: false, usaHorario: true },
  { texto: 'Ativando meus processos noturnos para simular sua campanha!', periodos: ['noite'], usaNome: false, usaHorario: true },
  { texto: 'Uma última campanha antes do fim do dia?', periodos: ['noite'], usaNome: false, usaHorario: true },
  { texto: 'Não deixe para amanhã o que pode simular hoje!', periodos: ['noite'], usaNome: false, usaHorario: true },
  { texto: 'Eu já tava quase indo dormir!', periodos: ['madrugada'], usaNome: false, usaHorario: true },
  { texto: 'Mesmo de madrugada, estou pronta para te ajudar!', periodos: ['madrugada'], usaNome: false, usaHorario: true },
  { texto: (nome) => `Começando o dia com inspiração, ${nome}?`, periodos: ['manha'], usaNome: true, usaHorario: true },
  { texto: `Começando o dia com inspiração?`, periodos: ['manha'], usaNome: false, usaHorario: true },
]


const inputWrapperRef = ref<HTMLElement | null>(null)
let posAnteriorTop: number | null = null

// Captura a posição antes da mudança reativa rodar
watch(
  () => mensagens.value.length > 0,
  async (temMensagens, tinhaMensagens) => {
    const el = inputWrapperRef.value
    if (!el) return

    // Se ainda não tínhamos medido antes de mudar, pega o rect atual
    const firstTop = posAnteriorTop ?? el.getBoundingClientRect().top

    // Espera o Vue atualizar o DOM (exibir .conversa e remover .chat-input--empty)
    await nextTick()

    const lastTop = el.getBoundingClientRect().top
    const deltaY = firstTop - lastTop

    // Atualiza referência para próximas transições
    posAnteriorTop = lastTop

    if (Math.abs(deltaY) < 1) return

    // 1. Invert: joga o elemento visualmente de volta para a posição antiga sem transição
    el.style.transition = 'none'
    el.style.transform = `translateY(${deltaY}px)`

    // Força reflow para o navegador registrar o transform inicial
    el.getBoundingClientRect()

    // 2. Play: anima suavemente até a posição final (0)
    requestAnimationFrame(() => {
      el.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'
      el.style.transform = 'translateY(0)'
    })

    // Limpa estilos inline após a animação
    const limpar = () => {
      el.style.transition = ''
      el.style.transform = ''
      el.removeEventListener('transitionend', limpar)
    }
    el.addEventListener('transitionend', limpar)
  },
  { flush: 'pre' } // roda antes do Vue aplicar as alterações no DOM
)

function obterPeriodoDia(data: Date = new Date()): PeriodoDia {
  const hora = data.getHours()
  if (hora >= 5 && hora < 12) return 'manha'
  if (hora >= 12 && hora < 18) return 'tarde'
  if (hora >= 18) return 'noite'
  return 'madrugada'
}

function sortearItem<T>(itens: T[]): T {
  return itens[Math.floor(Math.random() * itens.length)]!
}

function resolverTexto(item: MensagemBoasVindas, nome: string): string {
  return item.usaNome ? item.texto(nome) : item.texto
}

/** Sorteia saudação e frase inicial evitando repetir nome ou horário entre h1 e p. */
function sortearBoasVindas(nome: string, agora: Date = new Date()): {
  saudacao: string
  fraseInicial: string
} {
  const periodo = obterPeriodoDia(agora)

  const saudacoesElegiveis = saudacoes.filter(
    (item) => (!item.periodos || item.periodos.includes(periodo)) && (nome ? true : !item.usaNome),
  )
  const saudacaoEscolhida = sortearItem(saudacoesElegiveis)

  const frasesElegiveis = frasesIniciais.filter(
    (item) =>
      (!item.periodos || item.periodos.includes(periodo)) &&
      (!item.usaNome || (Boolean(nome) && !saudacaoEscolhida.usaNome)) &&
      (!item.usaHorario || !saudacaoEscolhida.usaHorario),
  )
  const fraseEscolhida = sortearItem(frasesElegiveis)

  return {
    saudacao: resolverTexto(saudacaoEscolhida, nome),
    fraseInicial: resolverTexto(fraseEscolhida, nome),
  }
}

const boasVindas = ref(sortearBoasVindas(primeiroNome))

watch(
  () => mensagens.value.length === 0,
  (vazio, eraVazio) => {
    if (vazio && !eraVazio) {
      boasVindas.value = sortearBoasVindas(primeiroNome)
    }
  },
)

// Painel de simulação (tab-simulacao, nó 641:1860; Leo, 28/10).
// Abre sozinho na primeira vez que a regra aparece; depois disso vale a escolha da pessoa.
const painelAberto = ref(false)
const jaAbriuPelaRegra = ref(false)

watch(
  regra,
  (novaRegra) => {
    if (novaRegra && !jaAbriuPelaRegra.value) {
      painelAberto.value = true
      jaAbriuPelaRegra.value = true
    } else if (!novaRegra) {
      painelAberto.value = false
      jaAbriuPelaRegra.value = false
    }
  },
  { immediate: true },
)

// Depois da primeira troca, o convite inicial some: a conversa já diz o que fazer.
const placeholderDoCampo = computed<string>(() => {
  if (somenteLeitura.value) return 'Conversa aberta só para consulta'
  return mensagens.value.length === 0 ? 'Descreva sua campanha para a Lana' : 'Responder à Lana'
})

// Mantém a última mensagem (ou o resultado) visível quando algo novo chega.
watch(
  () => mensagens.value.length,
  async () => {
    await nextTick()
    fimDaConversa.value?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  },
)
</script>

<template>
  <div class="chat-page relative z-10" :class="{ 'empty-state': mensagens.length === 0 }">
    <Transition name="fade-out" appear>
      <Particles
        v-if="mensagens.length === 0"
        profile="perfectly-clear-for-the-background"
        :config="{ colorA: corDestaqueHex, colorB: corDestaqueHex, bg: coresHex['theme-bg1'] }"
      />
    </Transition>

    <Transition name="fade-out" appear>
      <div
        v-if="mensagens.length === 0"
        aria-hidden="true"
        class="glow-backdrop pointer-events-none select-none"
        :style="{ '--glow-color': corBrilho }"
      />
    </Transition>

    <!-- Estado vazio (sem mensagens, boas-vindas): continua como está hoje, sem barra e sem painel (427:694) -->
      <div v-if="mensagens.length === 0" class="conversa-vazia">
        <div class="welcome">
          <img :src="logoFull" alt="Logo" class="ratio-square w-[50px] mb-2!" />
          <h1 class="text-main-title! mb-3!">{{ boasVindas.saudacao }}</h1>
          <p class="text-header-2!">{{ boasVindas.fraseInicial }}</p>
        </div>

        <div class="chat-input chat-input--empty">
          <Input :ocupado="ocupado" :realceEspecial=true :compacto=true :placeholder="placeholderDoCampo" @send="chat.enviar" />
        </div>
      </div>

      <!-- Coluna da conversa com mensagens: ocupa toda a largura entre a sidebar e o painel -->
      <div v-else class="conversa">
        <!-- Barra do topo (chat-bar, nó 427:713): encosta na sidebar e no painel -->
        <ChatHeader
          :campanha="campanha"
          :data="dataInicio"
          :etapa-aprovacao="etapaAprovacao"
          :ocupado="ocupado"
          :painel-aberto="painelAberto"
          :tem-regra="!!regra"
          @parametros="painelAberto = !painelAberto"
          @compartilhar="abrirCompartilhar"
        />
        <CompartilharCampanhaModal
          v-if="modalCompartilharAberto"
          :nome-inicial="campanha?.nome ?? ''"
          :conferencia="conferencia"
          :etapa-aprovacao="etapaAprovacao"
          :erro-envio="erroEnvio"
          @fechar="modalCompartilharAberto = false"
          @compartilhar="chat.enviarParaAprovacao"
        />
        <!-- Conteúdo centralizado de até 832px (AgentRes e Input do protótipo 427:694) -->
        <div class="conversa-conteudo">
          <!-- Aviso de campanha desatualizada no topo da conversa (427:694) -->
          <p v-if="etapaAprovacao === 'desatualizada'" class="chat-aviso-desatualizada" role="status">
            A campanha mudou depois da simulação: simule de novo para compartilhar.
          </p>
          
          <div class="messages" aria-live="polite">
            <template v-for="mensagem in mensagens" :key="mensagem.chave">
              <FerramentasDropdown
                v-if="mensagem.papel === 'agente' && mensagem.events && mensagem.events.length > 0"
                :events="mensagem.events"
              />
              <MensagemSistema
                v-if="mensagem.papel === 'sistema'"
                :mensagem="mensagem"
                :carregando="
                  Boolean(
                    mensagem.simulacao_id && simulacoesCarregando.includes(mensagem.simulacao_id),
                  )
                "
                @ver-resultado="chat.carregarResultadoSimulacao"
                @aplicar-cenario="chat.aplicarCenario"
              />
              <ResultadoSimulacao
                v-else-if="mensagem.resultado"
                :resultado="mensagem.resultado"
                @aplicar-cenario="chat.aplicarCenario"
              />
              <div v-else class="mensagem-item">
                <SpeechBubble :message="mensagem.texto" :papel="mensagem.papel" />
                <!-- Card do Pedido (escolhe entre correção e intercorrência) -->
                <CartaoPedido
                  v-if="mensagem.solicitacao"
                  :solicitacao="mensagem.solicitacao"
                  @confirmar="(motivo) => chat.enviarSolicitacaoCorrecao(mensagem, motivo)"
                  @desistir="() => chat.cancelarSolicitacaoCorrecao(mensagem)"
                  @salvar-motivo="
                    (novoMotivo) => chat.atualizarMotivoSolicitacao(mensagem, novoMotivo)
                  "
                />
              </div>
            </template>
            <p v-if="aguardandoLana" class="pensando">A Lana está escrevendo…</p>
            <p v-if="simulando" class="pensando">
              <template v-if="etapaSimulacao">{{ etapaSimulacao }} · </template>A Lana está gerando o
              código da regra e simulando sobre os dados reais…
            </p>
            <div class="flex items-center gap-3 self-start">
              <i class="bi bi-info-circle text-label text-theme-txt2"></i>
              <p class="text-label text-theme-txt2">
                Até a Lana pode cometer erros! Valide todas as informações antes de compartilhar uma
                campanha.
              </p>
            </div>
            <div ref="fimDaConversa" class="fim-da-conversa" />
          </div>
          <div v-if="podeVoltarRascunho" class="chat-voltar-rascunho">
            <p class="voltar-rascunho-texto">
              Esta campanha foi reprovada. Edite para voltar a conversar.
            </p>
            <button
              type="button"
              class="botao-editar-campanha"
              :disabled="aguardandoLana || simulando || editandoCampanha"
              @click="chat.editarCampanhaReprovada"
            >
              Editar campanha
            </button>
          </div>
        <div v-else class="chat-input">
          <Input :ocupado="ocupado" :placeholder="placeholderDoCampo" @send="chat.enviar" />
        </div>
      </div>
      </div>

    <!-- Painel de simulação (tab-simulacao, nó 641:1860): 500px, altura inteira da janela -->
    <aside v-if="regra && painelAberto" id="tab-simulacao" class="tab-simulacao">
      <ParametrosPanel
        :regra="regra"
        :campos-vazios="camposVazios"
        :pode-simular="podeSimular"
        :simulando="simulando"
        :ocupado="ocupado"
        @alterar="chat.atualizarParametro"
        @simular="chat.simular"
        @fechar="painelAberto = false"
      />
    </aside>
  </div>
</template>

<style scoped>

/* Página do chat: sem limite fixo de 1000px na página quando há conversa (protótipo 427:694) */
.chat-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  background-color: var(--theme-bg1);
  color: var(--theme-txt-1);
}

/* Estado vazio (sem mensagens): centralizado na página, sem barra nem painel */
.chat-page.empty-state {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px 24px 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: transparent;
  isolation: isolate;
}

.conversa-vazia {
  position: relative;
  z-index: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 56px;
}

.welcome {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-bottom: 0;
}

.welcome h1 {
  color: var(--theme-txt-1);
  font-family: var(--font-forum);
  font-size: clamp(48px, 9vw, 96px);
  font-weight: 400;
  line-height: 1;
  margin: 0;
}

.welcome p {
  font-family: var(--font-forum);
  color: var(--theme-txt2);
  font-size: clamp(24px, 4vw, 44px);
  line-height: 1.1;
  margin: -4px 0 0;
}

/* Coluna da conversa: ocupa toda a largura entre a sidebar e o painel */
.conversa {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

/* Conteúdo da conversa centralizado em até 832px com 24px de respiro (427:694) */
.conversa-conteudo {
  width: 100%;
  max-width: 832px;
  margin: 0 auto;
  padding: 25px;
  padding-bottom: 0;
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
}

/* Frase da etapa desatualizada no topo da conversa (Leo, 28/10) */
.chat-aviso-desatualizada {
  color: var(--color-orange);
  font-family: var(--font-raleway);
  font-size: 13px;
  line-height: 1.4;
  margin: 0 0 16px;
  padding: 8px 12px;
  border-radius: 6px;
  background-color: color-mix(in srgb, var(--color-orange) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--color-orange) 30%, transparent);
  align-self: stretch;
  text-align: center;
}

.messages {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16px;
  padding-bottom: 16px;
}

.chat-input {
  position: sticky;
  bottom: 0;
  width: 100%;
  padding-bottom: 16px;
  background-color: var(--theme-bg1);
  z-index: 20;
}

.chat-input--empty {
  padding-bottom: 0;
  background-color: transparent;
  display: flex;
  justify-content: center;
}

.chat-voltar-rascunho {
  position: sticky;
  bottom: 0;
  width: 100%;
  padding: 16px 0;
  background-color: var(--theme-bg1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.voltar-rascunho-texto {
  color: var(--theme-txt2);
  font-family: var(--font-raleway);
  font-size: 13px;
  text-align: center;
  margin: 0;
}

.botao-editar-campanha {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 20px;
  border-radius: 8px;
  background-color: var(--highligh-color);
  color: var(--theme-bg1);
  font-family: var(--font-raleway);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: opacity 0.2s;
}

.botao-editar-campanha:hover:not(:disabled) {
  opacity: 0.9;
}

.botao-editar-campanha:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Painel de simulação (tab-simulacao, nó 641:1860): 500px, altura inteira, colado à direita */
.tab-simulacao {
  position: sticky;
  top: 0;
  width: 350px;
  height: 100vh;
  flex-shrink: 0;
  background-color: var(--theme-bg1);
  border-left: 2px solid var(--theme-bg2);
  display: flex;
  flex-direction: column;
  padding: 25px;
  box-sizing: border-box;
  z-index: 20;
}

/* Em telas com menos de 1200px, o painel aberto vira gaveta por cima da conversa (427:694) */
@media (max-width: 1199px) {
  .tab-simulacao {
    position: fixed;
    right: 0;
    top: 0;
    height: 100vh;
    width: min(500px, 100vw);
    box-shadow: -4px 0 24px rgba(0, 0, 0, 0.5);
    z-index: 50;
  }
}

@media (max-width: 600px) {
  .tab-simulacao {
    padding: 24px 16px;
  }
}

.fim-da-conversa {
  scroll-margin-bottom: 140px;
}

.pensando {
  align-self: flex-start;
  color: var(--theme-txt2);
  font-family: var(--font-raleway);
  font-size: 14px;
  font-style: italic;
}

.mensagem-item {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.glow-backdrop {
  animation: 10s ease-in-out infinite glow-drift;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  transform-origin: center center;
  width: 100%;
  height: 100%;
  z-index: 0;
  filter: blur(40px);
  pointer-events: none;
  will-change: opacity, transform;
  background: radial-gradient(
    ellipse 48% 42% at 50% 56%,
    color-mix(in srgb, var(--glow-color) 28%, transparent) 0%,
    color-mix(in srgb, var(--glow-color) 16%, transparent) 26%,
    color-mix(in srgb, var(--glow-color) 7%, transparent) 52%,
    color-mix(in srgb, var(--glow-color) 2%, transparent) 74%,
    transparent 92%
  );  
}

.fade-out-enter-active {
  transition: 
    opacity 1s ease-in, 
    transform 1s ease-out
}

.fade-out-leave-active {
  transition: 
    opacity 0.25s ease-in, 
    transform 0.25s ease-in
}

.fade-out-leave-active {
  animation: none;
}

.fade-out-enter-from,
.fade-out-leave-to {
  opacity: 0;
  scale: 0.7
}

.fade-out-enter-to,
.fade-out-leave-from {
  opacity: 1;
  scale: 1
}

@keyframes glow-drift {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(0.9);
  }
  50% {
    transform: translate(-50%, -50%) scale(1);
  }
}

.chat-input:not(.chat-input--empty) {
  max-width: 832px;
  margin: 0 auto;
}
</style>
