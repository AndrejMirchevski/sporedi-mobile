/** All UI strings (Macedonian). Components never hard-code text. */
export const mk = {
  tabs: {
    deposits: 'Депозити',
    loans: 'Кредити',
    compare: 'Спореди',
    more: 'Повеќе',
  },
  errors: {
    network: 'Нема интернет конекција. Проверете ја врската и обидете се повторно.',
    server: 'Серверот не одговара како што треба. Обидете се повторно подоцна.',
    timeout: 'Барањето трае предолго. Обидете се повторно.',
  },
  format: {
    empty: '—',
    denar: 'ден.',
    month: 'месец',
    months: 'месеци',
    sight: 'По видување',
  },
} as const;
