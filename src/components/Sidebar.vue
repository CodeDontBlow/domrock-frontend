<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useTemaStore } from '@/stores/tema'
import { logosCompactos } from '@/assets/logos'
import type { MenuItem, User } from '@/types/sidebar'

import { encerrarSessao } from '@/services/auth'
import { usePerfil } from '@/composables/usePerfil'
import { useSeusChats } from '@/(user)/campanhas/useSeusChats'
import { useChatStore } from '@/(user)/chat/stores/chat'

const router = useRouter()
const route = useRoute()
const { corDestaque } = storeToRefs(useTemaStore())
const logo = computed(() => logosCompactos[corDestaque.value])

// Abaixo desta largura a barra começa recolhida e, aberta, fica por cima do conteúdo.
const CONSULTA_CELULAR = '(max-width: 900px)'

const { perfil: profile, ehAuditor } = usePerfil()
const usuario = ref(JSON.parse(localStorage.getItem('usuario') ?? 'null'))
const username = ref(usuario.value?.nome ?? 'Usuário')

const isCollapsed = ref(false)
const isMobile = ref(false)
let consultaCelular: MediaQueryList | null = null

function toggleSidebar(): void {
  isCollapsed.value = !isCollapsed.value
}

function acompanharLargura(consulta: MediaQueryList | MediaQueryListEvent): void {
  isMobile.value = consulta.matches
  isCollapsed.value = consulta.matches
}

const { chats, carregar: carregarChats } = useSeusChats()

onMounted(() => {
  consultaCelular = window.matchMedia(CONSULTA_CELULAR)
  acompanharLargura(consultaCelular)
  consultaCelular.addEventListener('change', acompanharLargura)
  if (profile.value !== 'ADMIN' && !ehAuditor.value) carregarChats()
})

onBeforeUnmount(() => consultaCelular?.removeEventListener('change', acompanharLargura))

const menuItems = computed<MenuItem[]>(() => {
  if (ehAuditor.value) {
    return [
      { id: 'auditoria', label: 'Auditoria', icon: 'bi bi-journal-check', rota: '/auditoria' },
    ]
  }

  if (profile.value === 'ADMIN') {
    return [{ id: 'usuarios', label: 'Usuários', icon: 'bi bi-people', rota: '/admin' }]
  }

  return [
    //pluscircle
    { id: 'nova-campanha', label: 'Nova Campanha', icon: 'bi bi-plus-circle', rota: '/' },
    //piggybank. Supervisor cai na fila de aprovação; Gerente, em "Minhas campanhas" (decisão do PO, 26/10).
    {
      id: 'campanhas',
      label: 'Campanhas',
      icon: 'bi bi-piggy-bank',
      rota: profile.value === 'SUPERVISOR' ? '/campanha' : '/campanhas',
    },
    //calendar4event
    { id: 'solicitacoes', label: 'Solicitações', icon: 'bi bi-calendar4-event', rota: '/solicitacoes' },
    //cloudarrowup: só o Supervisor importa a base do mês
    ...(profile.value === 'SUPERVISOR'
      ? [
          {
            id: 'importar',
            label: 'Importar base',
            icon: 'bi bi-cloud-arrow-up',
            rota: '/importar',
          },
        ]
      : []),
    //gear
    { id: 'configuracoes', label: 'Configurações', icon: 'bi bi-gear', rota: '/configuracoes' },
  ]
})

const user = ref<User>({
  nome: username.value,
  cargo: profile.value ?? '',
})

// Além da própria `rota`: o Supervisor entra pela fila (/campanha) e abre o detalhe em
// /campanhas/:id, que continua sendo "Campanhas" (A6-123).
const ROTAS_EXTRAS: Record<string, string[]> = { campanhas: ['/campanha', '/campanhas'] }

function casaRota(path: string, rota: string): boolean {
  if (rota === '/') return path === '/'
  return path === rota || path.startsWith(`${rota}/`)
}

/** Item da rota atual, pelo prefixo mais longo, para valer também no F5 e no voltar (A6-123). */
const activeItem = computed(() => {
  const candidatos = menuItems.value.flatMap((item) =>
    [item.rota, ...(ROTAS_EXTRAS[item.id] ?? [])]
      .filter((rota): rota is string => !!rota && casaRota(route.path, rota))
      .map((rota) => ({ id: item.id, tamanho: rota.length })),
  )
  candidatos.sort((a, b) => b.tamanho - a.tamanho)
  return candidatos[0]?.id ?? 'nova-campanha'
})

function navegarParaCampanha(id: number): void {
  router.push({ name: 'chat', query: { campanha: id } })
  if (isMobile.value) isCollapsed.value = true
}

function selectItem(item: MenuItem): void {
  if (item.id === 'nova-campanha') useChatStore().novaConversa()
  if (item.rota) router.push(item.rota)
  if (isMobile.value) isCollapsed.value = true
}

watch(
  () => route?.fullPath,
  () => {
    if (profile.value !== 'ADMIN' && !ehAuditor.value) carregarChats()
  },
)
</script>

<template>
  <div
    v-if="isMobile && !isCollapsed"
    class="sidebar-fundo"
    aria-hidden="true"
    @click="toggleSidebar"
  />
  <aside
    class="sidebar"
    :class="{
      'sidebar--collapsed': isCollapsed,
      'sidebar--sobreposta': isMobile && !isCollapsed,
      'sidebar--flutuante': isMobile && isCollapsed,
    }"
  >
    <div class="sidebar-header">
      <span class="brand-name"> CAMP<strong class="brand-accent">LANA</strong> </span>

      <button
        v-if="isCollapsed"
        class="logo-button"
        type="button"
        aria-label="Abrir barra lateral"
        @click="toggleSidebar"
      >
        <img :src="logo" alt="" class="logo" />
      </button>

      <button
        v-else
        class="toggle-btn"
        type="button"
        aria-label="Alternar barra lateral"
        :aria-expanded="!isCollapsed"
        @click="toggleSidebar"
      >
        <i class="sidebar-icon bi bi-layout-sidebar"></i>
      </button>
    </div>

    <nav class="sidebar-menu">
      <button
        v-for="item in menuItems"
        :key="item.id"
        class="menu-item"
        :class="{ active: activeItem === item.id }"
        @click="selectItem(item)"
      >
        <i :class="[item.icon, 'menu-icon']"></i>
        <span class="menu-label">{{ item.label }}</span>
      </button>
    </nav>

    <div v-if="!ehAuditor && chats.length > 0" class="sidebar-chats">
      <div class="chats-header">
        <span class="chats-title">Seus Chats</span>
        <i class="chats-sort-icon bi bi-arrow-down-up"></i>
      </div>

      <ul class="chats-list">
        <li
          v-for="chat in chats"
          :key="chat.id"
          class="chat-item"
          @click="navegarParaCampanha(chat.id)"
        >
          <span class="chat-title">{{ chat.titulo }}</span>
          <span class="chat-date">{{ chat.data }}</span>
        </li>
      </ul>
    </div>

    <div class="sidebar-footer">
      <div class="user-info">
        <span class="user-name">{{ user.nome }}</span>
        <span class="user-role">{{ user.cargo }}</span>
      </div>

      <button class="logout-btn" @click="encerrarSessao">
        <i class="logout-icon bi bi-power"></i>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.logo {
  width: 32px;
  height: auto;
  display: block;
  margin-left: 8px;
}

.sidebar {
  border-right: 2px solid var(--theme-bg2);
  transition:
    width 0.25s ease,
    flex-basis 0.25s ease,
    padding 0.25s ease;
  display: flex;
  flex: 0 0 260px;
  flex-direction: column;
  width: 260px;
  /* Acompanha a rolagem: a conversa rola, a barra fica na altura da janela. */
  position: sticky;
  top: 0;
  align-self: flex-start;
  height: 100dvh;
  background-color: var(--theme-bg1);
  color: var(--theme-txt-1);
  padding: 16px;
  box-sizing: border-box;
}

.sidebar--collapsed {
  flex-basis: 56px;
  width: 56px;
  padding: 16px 8px;
}

.sidebar--collapsed .sidebar-header {
  justify-content: center;
  margin-bottom: 0;
}

.sidebar--collapsed .brand-name,
.sidebar--collapsed .sidebar-menu,
.sidebar--collapsed .sidebar-chats,
.sidebar--collapsed .sidebar-footer {
  display: none;
}

.sidebar--sobreposta {
  position: fixed;
  z-index: 30;
  left: 0;
  box-shadow: 8px 0 24px rgb(0 0 0 / 45%);
}

/* Celular recolhido: sobra só o botão de abrir, flutuando, e a conversa usa a largura toda. */
.sidebar--flutuante {
  position: fixed;
  z-index: 30;
  top: 10px;
  left: 10px;
  width: auto;
  height: auto;
  flex-basis: auto;
  padding: 0;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgb(0 0 0 / 40%);
}

.sidebar-fundo {
  position: fixed;
  z-index: 29;
  inset: 0;
  background-color: rgb(0 0 0 / 50%);
}

.toggle-btn:focus-visible,
.menu-item:focus-visible,
.logout-btn:focus-visible {
  outline: 2px solid var(--highligh-color);
  outline-offset: 2px;
}

.sidebar-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 24px;
}

.toggle-btn {
  margin-left: auto;
  background: none;
  border: none;
  color: var(--theme-txt-1);
  cursor: pointer;
}

.logo-button {
  display: flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
}

.logo-button:focus-visible {
  outline: 2px solid var(--highligh-color);
  outline-offset: 2px;
}

.sidebar-menu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 24px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  color: var(--theme-txt-1);
  padding: 5px 8px;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  font-size: 14px;
}

.menu-item:hover {
  background-color: color-mix(in srgb, var(--theme-txt-1) 8%, transparent);
}

.menu-item.active {
  background-color: color-mix(in srgb, var(--highligh-color) 16%, transparent);
  color: var(--highligh-color);
}

.menu-item.active .menu-icon {
  color: var(--highligh-color);
}

.sidebar-chats {
  overflow-y: auto;
}

.chats-header {
  display: flex;
  justify-content: space-between;
  color: var(--theme-txt-1);
  font-size: 12px;
  margin-bottom: 8px;
  padding: 0 8px;
}

.chats-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.chat-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 8px;
  font-size: 13px;
  color: var(--theme-txt-1);
  border-radius: 6px;
  cursor: pointer;
}

.chat-item:hover {
  background-color: color-mix(in srgb, var(--theme-txt-1) 8%, transparent);
}

.chat-date {
  color: var(--theme-txt2);
  font-size: 11px;
}

.sidebar-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  padding-inline: 16px;
  border-top: 2px solid var(--theme-bg2);
  margin-top: auto;

  margin-inline: -16px;
  width: calc(100% + 32px);
  box-sizing: border-box;
}

.user-name {
  display: block;
  font-size: 13px;
  font-weight: 600;
}

.user-role {
  display: block;
  font-size: 11px;
  color: var(--theme-txt2);

  text-transform: lowercase;

  &::first-letter {
    text-transform: uppercase;
  }
}

.logout-btn {
  padding-inline: 10px;
  background: none;
  border: none;
  color: var(--theme-txt-1);
  cursor: pointer;
  transition: color ease-out 150ms;

  &:hover {
    color: var(--color-red);
  }
}

.brand-name {
  color: var(--theme-txt-1);
  font-family: var(--font-inconsolata);
  font-size: 24px;
  line-height: 28px;
}

.brand-accent {
  color: var(--highligh-color);
  font-weight: 500;
}

.sidebar-icon {
  font-size: 14px;
}

.menu-icon {
  width: 18px;
  color: var(--theme-txt-1);
  font-size: 16px;
}

.menu-label {
  font-family: var(--font-raleway);
  font-size: 16px;
  line-height: 18px;
}

.chats-title {
  color: var(--theme-txt2);
  font-size: 16px;
  line-height: 16px;
}

.chats-sort-icon {
  color: var(--theme-txt2);
  font-size: 14px;
}

.chat-title {
  color: var(--theme-txt-1);
  font-family: var(--font-inconsolata);
  font-size: 14px;
  line-height: 15px;
}

.chat-date {
  color: var(--theme-txt2);
  font-family: var(--font-inconsolata);
  font-size: 12px;
  line-height: 12px;
}

.user-name {
  display: block;
  color: var(--theme-txt-1);
  font-size: 16px;
  line-height: 16px;
  font-weight: 600;
}

.user-role {
  display: block;
  margin-top: 4px;
  color: var(--theme-txt2);
  font-size: 12px;
  line-height: 12px;
}

.logout-icon {
  font-size: 16px;
}
</style>
