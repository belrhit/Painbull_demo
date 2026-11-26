// Courbes et constantes de mouvement propres à la maison LE PAIN BUL
// Calmes, maîtrisées, inspirées de l'édition de haute pâtisserie (jamais rebondissantes ni brusques)

export const LPB_EASE = [0.22, 1, 0.36, 1] as const;
export const LPB_EASE_SOFT = [0.16, 1, 0.3, 1] as const;
export const LPB_EASE_EXIT = [0.4, 0, 1, 1] as const;

export const LPB_DURATION = {
  fast: 0.22,
  base: 0.38,
  editorial: 0.65,
  hero: 0.9,
} as const;

export const LPB_VIEWPORT = {
  once: true,
  amount: 0.12,
} as const;
