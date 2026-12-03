import logoAzulFull from './logos/logo-azul-full.png'
import logoRosaFull from './logos/logo-rosa-full.png'
import logoRoxoFull from './logos/logo-roxo=full.png'
import logoVerdeFull from './logos/logo-verde-full.png'
import logoAzul from './logos/logo-azul.svg'
import logoRosa from './logos/logo-rosa.png'
import logoRoxo from './logos/logo-roxo.png'
import logoVerde from './logos/logo-verde.png'
import type { CorDestaque } from '@/stores/tema'

export const logosFull: Record<CorDestaque, string> = {
  purple: logoRoxoFull,
  blue: logoAzulFull,
  green: logoVerdeFull,
  pink: logoRosaFull,
}

export const logosCompactos: Record<CorDestaque, string> = {
  purple: logoRoxo,
  blue: logoAzul,
  green: logoVerde,
  pink: logoRosa,
}
