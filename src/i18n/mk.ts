/** Approved explanation of девизна клаузула, shared by the detail screen hint and the glossary. */
const FX_CLAUSE_EXPLANATION =
  'Ако денарот ја загуби вредноста во однос на странската валута, ратата станува поголема.';

/**
 * All UI strings in Macedonian, the default language. Components never hard-code text: they read the
 * strings of the chosen language with `useStrings()` (code outside components uses `getStrings()`).
 * `en.ts` and `sq.ts` are typed `Strings`, so tsc fails when a key is missing there.
 */
export const mk = {
  tabs: {
    home: 'Почетна',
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
  ui: {
    clearSearch: 'Исчисти го пребарувањето',
    all: 'Сите',
    retry: 'Обидете се повторно',
    resetFilters: 'Ресетирајте ги филтрите',
    updatedAt: 'Ажурирано на',
    loading: 'Се вчитува…',
    logo: 'Народна банка на Република Северна Македонија',
    close: 'Затвори',
    selected: 'избрано',
    sortAscending: 'растечки',
    sortDescending: 'опаѓачки',
  },
  filters: {
    // Names as on sporedi.nbrm.mk. Currency, term and rate type are shared by deposits and loans.
    currency: 'Валута',
    term: 'Рок',
    rateType: 'Тип на каматна стапка',
    loanType: 'Тип на кредит',
    incomeType: 'Примања во',
    secured: 'Обезбеден',
    bank: 'Банка',
    amount: 'Износ',
    moreFilters: 'Повеќе филтри',
    myBanks: 'Мои банки',
    myBanksOnly: 'Само мои банки',
    // "Повеќе филтри" sheet (T32). The title is `moreFilters`.
    advanced: {
      apply: 'Примени',
      reset: 'Ресетирај',
      termFrom: 'Рок од',
      termTo: 'Рок до',
      myAmount: 'Износ што го имам',
      minRate: 'Минимална каматна стапка',
      amountNeeded: 'Износ што ми треба',
      maxTotalCost: 'Максимална СВТ',
      amountPlaceholder: 'на пр. 50.000',
      ratePlaceholder: 'на пр. 3,5',
      termHint: 'Рокот од–до го заменува изборот за точен рок.',
      myAmountHint: 'Ги покажува депозитите што може да ги отворите со овој износ.',
      amountNeededHint: 'Ги покажува кредитите што можат да го покријат овој износ.',
      maxTotalCostHint: 'Кредитите без податок за СВТ не се прикажуваат.',
      /** Accessibility label of the button when filters are active: "Повеќе филтри, 2 активни". */
      buttonActive: (n: number): string => `Повеќе филтри, ${n} активни`,
    },
  },
  sort: {
    label: 'Подреди по',
    rate: 'Каматна стапка',
    totalCost: 'СВТ',
    bank: 'Банка',
    minAmount: 'Минимален износ',
    maxAmount: 'Максимален износ',
    term: 'Рок',
  },
  states: {
    emptyDeposits: 'Нема депозити за избраните филтри.',
    emptyLoans: 'Нема кредити за избраните филтри.',
    notFound: 'Понудата не е пронајдена.',
    back: 'Назад',
  },
  card: {
    bestOffer: 'Најдобра понуда',
    /** The best mark on loans: they are ranked by СВТ, so the mark says so. */
    lowestTotalCost: 'Најниска СВТ',
    selected: 'Избрано',
    minAmount: 'Минимум',
    maxAmount: 'Најмногу',
    totalCost: 'СВТ',
    fxClause: 'Девизна клаузула',
    secured: 'Со обезбедување',
    unsecured: 'Без обезбедување',
    /** "1 понуда", "12 понуди" */
    offersCount: (n: number): string => (n === 1 ? '1 понуда' : `${n} понуди`),
  },
  detail: {
    bank: 'Банка',
    currency: 'Валута',
    term: 'Рок',
    minAmount: 'Минимален износ на депозит',
    maxAmount: 'Максимален износ',
    rateType: 'Тип на каматна стапка',
    sightDeposit: 'Депозит по видување',
    loanType: 'Тип на кредит',
    incomeType: 'Примања во',
    secured: 'Обезбеден',
    fxClause: 'Девизна клаузула',
    nominalRate: 'Номинална каматна стапка',
    totalCost: 'СВТ (стапка на вкупни трошоци)',
    updated: 'Ажурирано',
    info: 'Други информации',
    yes: 'Да',
    no: 'Не',
    openBankPage: 'Повеќе за услугата',
    showMore: 'Прикажи повеќе',
    showLess: 'Прикажи помалку',
    bankPageGone:
      'Страницата за услугата не е достапна, ја отворивме почетната страница на банката.',
    openBankPageFailed: 'Страната на банката не може да се отвори.',
    findBranch: 'Најди филијала',
    mapFailed: 'Мапата не може да се отвори.',
    bestForFilters: 'Најдобра понуда за избраните филтри',
    totalCostHint:
      'Стапка на вкупни трошоци: вкупната каматна стапка која ги вклучува сите трошоци на кредитот.',
    fxClauseHint: FX_CLAUSE_EXPLANATION,
  },
  compare: {
    title: 'Спореди',
    listHint: 'Држете притиснато на понуда за да ја споредите.',
    selectionHint: 'Допрете за да додадете или отстраните понуди.',
    cancelSelection: 'Откажи избор',
    emptyHint: 'Држете притиснато на понуда за да ја додадете. Можете да споредите до 3 понуди.',
    selectedBar: (n: number): string => `Избрани ${n}/3 · Спореди`,
    maxReached: 'Можете да споредите најмногу 3 понуди.',
    newTitle: 'Започни нова споредба?',
    newMessage: 'Депозитите и кредитите не можат да се споредуваат заедно. Избраното ќе се исчисти.',
    newConfirm: 'Започни',
    cancel: 'Откажи',
    remove: 'Отстрани',
    clearAll: 'Исчисти сè',
    clearTitle: 'Да се исчисти споредбата?',
    clearMessage: 'Сите избрани понуди ќе се отстранат од споредбата.',
    best: 'Најдобро',
    calculatorTitle: 'Колку добивате',
    loanCalculatorTitle: 'Колку плаќате',
    depositChartTitle: 'Заработена камата по банка',
    loanChartTitle: 'Вкупно за плаќање по банка',
    chartSummary: (title: string, entries: string[]): string => `${title}, проценка: ${entries.join('; ')}.`,
    bestMarker: 'најдобро',
    addOne: 'Додадете уште една понуда за да ги споредите.',
    mixedCurrencies: 'Калкулаторот работи само за понуди во иста валута.',
    approx: (value: string): string => `≈ ${value}`,
    ratesNote: (date: string): string => `Пресметано по средниот курс на НБРМ од ${date}.`,
    rateMayChange: 'Износот во денари може да се менува со курсот.',
    belowMin: 'Под минималниот износ',
    aboveMax: 'Над максималниот износ',
    // Short row labels: the label column of the compare table is narrow.
    rows: {
      rate: 'Камата',
      totalCost: 'СВТ',
      term: 'Рок',
      currency: 'Валута',
      minAmount: 'Мин. износ',
      maxAmount: 'Макс. износ',
      rateType: 'Тип на стапка',
      fxClause: 'Дев. клаузула',
      secured: 'Обезбеден',
      updated: 'Ажурирано',
    },
  },
  calculator: {
    realCost: {
      summary: (borrowed: string, repaid: string, multiple: string): string =>
        `Позајмувате ${borrowed}, вкупно враќате ${repaid} (${multiple})`,
      interest: (interest: string): string => `од тоа камата: ${interest}`,
      note: 'Пресметано со номиналната стапка. СВТ ги вклучува и трошоците, па вистинската цена е малку повисока.',
      principal: 'Главница',
      interestLabel: 'Камата',
    },
    estimate: 'Проценка',
    note: 'Вистинската пресметка на банката може да се разликува.',
    amount: 'Износ',
    term: 'Рок (месеци)',
    interestEarned: 'Заработена камата',
    totalAtEnd: 'Вкупно на крајот',
    monthlyPayment: 'Месечна рата',
    totalPaid: 'Вкупно за плаќање',
    totalInterest: 'Вкупна камата',
    period: 'Период',
    forMonths: (n: number): string => `за ${n} месеци`,
    growthTitle: 'Заработена камата по месеци',
    monthShort: (n: number): string => `${n} м.`,
    growthSummary: (interest: string, months: number): string =>
      `Заработена камата по месеци, проценка: ${interest} за ${months} месеци.`,
  },
  home: {
    tagline: 'Спореди камати на кредити и депозити на едно место',
    bestDeposit: 'Највисока камата на депозит',
    cheapestLoan: 'Најниска СВТ на кредит',
    denarDeposit: 'денарски депозит',
    noOffer: 'Моментално нема понуда за прикажување.',
    dataFromBanks: (n: number): string => `Податоци од ${n} банки`,
    nearbyBanks: 'Банки во близина',
  },
  more: {
    title: 'Повеќе',
    aboutTitle: 'За апликацијата',
    aboutText:
      'Спореди ви помага лесно да ги споредите каматните стапки на кредитите и депозитите што ги нудат банките и штедилниците во Северна Македонија. Податоците се преземаат од јавниот сервис на Народната банка (sporedi.nbrm.mk).',
    glossaryTitle: 'Поимник',
    version: 'Верзија',
    aboutUpdates: 'Податоците ги собира Народната банка еднаш дневно и се освежуваат секој ден.',
    whatIsTitle: 'Што е депозит, а што кредит?',
    depositTitle: 'Депозит',
    depositText:
      'Парите ги оставате во банка, а банката ви плаќа камата. Колку подолго ги оставите и колку е повисока стапката, толку повеќе заработувате.',
    depositExample:
      'Пример: оставате 100.000 ден. на една година со стапка 3%. На крајот добивате околу 3.000 ден. камата.',
    loanTitle: 'Кредит',
    loanText:
      'Позајмувате пари од банка и ги враќате во рати, заедно со камата. Колку е пониска стапката, толку помалку вкупно плаќате.',
    loanExample:
      'Пример: позајмувате 300.000 ден. на пет години со стапка 6%. Месечната рата е околу 5.800 ден., а вкупно враќате околу 348.000 ден.',
    tutorialTitle: 'Како се користи',
    /** Button on the first launch. */
    tutorialStart: 'Започни',
    /** Button when the tutorial is opened from the More tab. */
    tutorialDone: 'Готово',
    /** The steps in order; the icons are in TutorialScreen. */
    tutorialSteps: {
      filter: { title: 'Филтрирајте', text: 'Изберете валута, рок и вид на стапка за да ги видите само понудите што ви требаат.' },
      sort: { title: 'Подредете', text: 'Подредете ги понудите по стапка, банка, износ или рок.' },
      open: { title: 'Отворете понуда', text: 'Допрете понуда за да ги видите сите податоци и врската до банката.' },
      calculate: { title: 'Пресметајте', text: 'Во понудата внесете износ и рок за проценка на заработката или ратата.' },
      compare: { title: 'Споредете', text: 'Задржете притисок на понуда за да ја изберете, па споредете до три понуди една до друга.' },
    },
    /** Same text in every language, so someone who switched by mistake can still find it. */
    languageRow: 'Јазик / Language / Gjuha',
    languageTitle: 'Јазик',
    languageNote:
      'Податоците од банките (имиња на банки, видови кредити, видови стапки и другите информации) остануваат на македонски, како што ги објавува Народната банка.',
    exchangeRow: 'Курсна листа',
    helpRow: 'Помош',
    learnSection: 'Научете',
    toolsSection: 'Алатки и поставки',
  },
  /** The exchange-rate list (T36). */
  rates: {
    title: 'Курсна листа',
    dateLabel: 'Важи за',
    hint: 'Среден курс на Народната банка: колку денари чини една единица валута. ▲ и ▼ ја покажуваат промената од претходниот ден.',
    empty: 'Нема објавена курсна листа во последните денови.',
    searchPlaceholder: 'Пребарај валута',
    source: 'Извор: курсна листа на НБРМ',
    noMatch: (query: string): string => `Нема валута за „${query}“`,
    changeUp: (amount: string): string => `порасна за ${amount}`,
    changeDown: (amount: string): string => `опадна за ${amount}`,
    changeNone: 'непроменет',
  },
  glossary: {
    nominalRate: {
      term: 'Номинална каматна стапка',
      text: 'Годишниот процент камата што банката го пресметува на износот. Не ги вклучува надоместоците.',
    },
    totalCost: {
      term: 'СВТ (стапка на вкупни трошоци)',
      text: 'Стапка на вкупни трошоци: вкупната каматна стапка која ги вклучува сите трошоци на кредитот. Затоа е подобра за споредба од номиналната стапка.',
    },
    fxClause: {
      term: 'Девизна клаузула',
      text: `Кредит во денари врзан за курсот на странска валута. ${FX_CLAUSE_EXPLANATION}`,
    },
    sightDeposit: {
      term: 'Депозит по видување',
      text: 'Парите може да ги подигнете во секое време, без да чекате рок. За тоа, каматата обично е пониска.',
    },
    rateType: {
      term: 'Фиксна / променлива стапка',
      text: 'Фиксната стапка останува иста додека трае договорот. Променливата може да се менува, па и ратата или заработката може да се променат.',
    },
    secured: {
      term: 'Обезбеден кредит',
      text: 'Кредит за кој банката бара гаранција, на пример имот, влог или жирант. Обезбедените кредити обично имаат пониска стапка.',
    },
    term: {
      term: 'Рок',
      text: 'Времето, во месеци, за кое го оставате депозитот или го враќате кредитот.',
    },
  },
  /** The help assistant (T37). */
  help: {
    title: 'Помош',
    greeting:
      'Здраво! Можам да ви најдам најдобра понуда од денешните податоци, да ви објаснам поим или да ви покажам како се користи апликацијата. Што ви треба?',
    menu: {
      findDeposit: 'Најди најдобар депозит',
      findLoan: 'Најди најповолен кредит',
      explain: 'Објасни ми поим',
      howTo: 'Како да …?',
      compare: 'Спореди понуди',
    },
    back: '← Назад',
    restart: 'Почни од почеток',
    any: 'Сеедно',
    whatIsThis: 'Што е ова?',
    typing: 'Ги барам понудите…',
    /** "МКД" on the currency chips. */
    mkd: 'МКД',
    continue: 'Продолжи',
    amountPlaceholder: 'или внесете износ',
    years: (n: number): string => (n === 1 ? '1 година' : `${n} години`),
    deposit: {
      currency: 'Во која валута сакате да штедите?',
      amount: 'Колку пари сакате да вложите?',
      early: 'Дали ќе ви требаат парите пред да истече рокот?',
      earlyYes: 'Да, во секое време',
      earlyNo: 'Не',
      term: 'На колку време може да ги оставите парите?',
      dontKnow: 'Не знам',
      maxTerm: 'Најмногу колку долго може да ги оставите?',
      upTo: (months: number): string => `До ${months} месеци`,
      rateType: 'Каков тип на каматна стапка сакате?',
      termSight: 'по видување',
      termUpTo: (months: number): string => `со рок до ${months} месеци`,
      termExact: (term: string): string => `на ${term}`,
      search: (amount: string, term: string): string => `Ги побарав депозитите за ${amount}, ${term}.`,
    },
    loan: {
      type: 'За што ви е потребен кредитот?',
      currency: 'Во која валута?',
      whatIsFx: 'Што е девизна клаузула?',
      amount: 'Колку пари ви требаат?',
      term: 'За колку време сакате да го вратите?',
      rateType: 'Каков тип на каматна стапка сакате?',
      search: (loanType: string, amount: string, term: string): string =>
        `Ги побарав кредитите „${loanType}“ за ${amount} на ${term}.`,
    },
    rateSuffix: (rateType: string): string => `, стапка: ${rateType}`,
    result: {
      bestDeposits: 'Најдобро одговараат, по највисока камата:',
      bestLoans: 'Најповолни се, по најниска СВТ:',
      loanWhy: 'Ги подредив по СВТ, бидејќи ги вклучува и трошоците на кредитот, не само каматата.',
      none: 'Нема понуда што одговара на одговорите. Пробајте друг износ или почнете од почеток.',
      nominal: 'номинална стапка',
      earned: 'Заработувате ≈',
      total: 'Вкупно добивате ≈',
      monthly: 'Месечна рата ≈',
      totalPaid: 'Вкупно враќате ≈',
      sightEstimate: 'проценка за 12 месеци',
      open: 'Отвори понуда',
      compare: 'Спореди ги',
      showAllDeposits: 'Прикажи ги сите депозити',
      showAllLoans: 'Прикажи ги сите кредити',
      changeAmount: 'Промени износ',
      replaceTitle: 'Да ја замениме споредбата?',
      replaceMessage: 'Веќе имате избрано понуди за споредба. Да ги замениме со овие?',
      replaceConfirm: 'Замени',
    },
    explain: {
      intro: 'Кој поим да ви го објаснам?',
      other: 'Друг поим',
      whatIs: 'Што е депозит, а што кредит?',
      accuracy: 'Дали податоците се точни?',
      source: 'Од каде се податоците?',
    },
    howTo: {
      intro: 'Што сакате да направите?',
      other: 'Друго прашање',
      openDeposits: 'Отвори депозити',
      openLoans: 'Отвори кредити',
      openCompare: 'Отвори споредба',
      openTutorial: 'Отвори водич',
      openRates: 'Отвори курсна листа',
      items: {
        filterDeposits: {
          question: 'Како да филтрирам депозити?',
          answer:
            'Во табот „Депозити“, горе изберете валута, рок и тип на каматна стапка. Листата веднаш ги покажува само понудите што одговараат.',
        },
        filterLoans: {
          question: 'Како да филтрирам кредити?',
          answer:
            'Во табот „Кредити“ изберете тип на кредит, примања, валута, рок, тип на стапка и дали кредитот е обезбеден.',
        },
        moreFilters: {
          question: 'Што се „Повеќе филтри“?',
          answer:
            'Копчето „Повеќе филтри“ под филтрите отвора страница со рок од–до, износ што го имате или ви треба, и најниска камата или највисока СВТ.',
        },
        sort: {
          question: 'Како да подредам?',
          answer:
            'Под филтрите допрете „Подреди по“: стапка, банка, износ или рок. Допрете го истиот избор уште еднаш за обратен редослед.',
        },
        compare: {
          question: 'Како да споредам понуди?',
          answer:
            'Задржете притисок на понуда за да ја изберете, па допрете уште до две. Лентата долу ја отвора споредбата. Депозитите и кредитите не се мешаат.',
        },
        calculate: {
          question: 'Како да пресметам заработка или рата?',
          answer:
            'Отворете ја понудата: во неа има калкулатор. Внесете износ и рок и ќе ја видите проценката.',
        },
        best: {
          question: 'Што значи „Најдобра понуда“?',
          answer:
            'Ја означува понудата со највисока камата (депозити) или најниска СВТ (кредити) за филтрите што сте ги избрале.',
        },
        bankPage: {
          question: 'Како да одам на страницата на банката?',
          answer: 'Отворете ја понудата и долу допрете „Повеќе за услугата“.',
        },
        remember: {
          question: 'Дали апликацијата ги памти филтрите?',
          answer: 'Да. Последните филтри и подредување се зачувуваат и следниот пат се таму.',
        },
        rates: {
          question: 'Курсна листа',
          answer:
            'Курсната листа ги покажува последните средни курсеви на Народната банка за евро, долар, франк, фунта и другите валути, со промената од претходниот ден.',
        },
        tutorial: {
          question: 'Покажи ми го водичот',
          answer: 'Водичот ја објаснува апликацијата во пет кратки чекори.',
        },
      },
    },
    compare: {
      intro: 'Дали веќе избравте понуди за споредба?',
      haveSelection: 'Имам веќе избрано',
      helpDeposit: 'Помогни ми со депозит',
      helpLoan: 'Помогни ми со кредит',
    },
  },
  /** "Колку можам да позајмам?" (T40). */
  borrow: {
    title: 'Колку можам да позајмам?',
    payment: 'Месечна рата што можам да ја плаќам',
    paymentPlaceholder: 'на пр. 10.000',
    denarsOnly: 'Само кредити во денари.',
    enterPayment: 'Внесете месечна рата за да видите колку можете да позајмите.',
    upTo: (amount: string): string => `до ${amount}`,
    nominalRate: 'Номинална стапка',
    capped: 'Ограничено на максималниот износ на банката.',
    disclaimer: 'Банката одлучува врз основа на вашите примања и кредитна историја.',
    showAll: 'Прикажи ги сите',
  },
  exportData: {
    button: 'Извези',
    sheetTitle: 'Извези понуди',
    pdf: 'PDF',
    pdfHint: 'Документ за читање и печатење',
    csv: 'Excel (CSV)',
    csvHint: 'Табела за Excel или Google Sheets',
    share: 'Сподели',
    save: 'Зачувај на уредот',
    saved: 'Зачувано',
    preparing: 'Се подготвува…',
    failed: 'Извозот не успеа. Обидете се повторно.',
    sharingUnavailable: 'Споделувањето не е достапно на овој уред.',
    titles: { deposits: 'Камати на депозити', loans: 'Камати на кредити', compare: 'Споредба на понуди' },
    filters: 'Филтри',
    /** "Понуди: 12" */
    offers: (n: number): string => `Понуди: ${n}`,
    columns: {
      bank: 'Банка',
      loanType: 'Тип на кредит',
      rate: 'Камата (%)',
      totalCost: 'СВТ (%)',
      minAmount: 'Мин. износ',
      maxAmount: 'Макс. износ',
      amountMkd: 'Износ во ден. (≈)',
      term: 'Рок',
      termMonths: 'Рок (месеци)',
      currency: 'Валута',
      rateType: 'Тип на стапка',
      fxClause: 'Дев. клаузула',
      secured: 'Обезбеден',
    },
  },
  disclaimer: {
    title: 'Важно',
    text: 'Податоците ги доставуваат банките и штедилниците, а тие се одговорни за нивната точност. Условите може да се разликуваат од прикажаните, па пред да одлучите проверете ги директно кај банката.',
  },
  format: {
    empty: '—',
    denar: 'ден.',
    month: 'месец',
    months: 'месеци',
    sight: 'По видување',
  },
};

/** The shape every language file must have. */
export type Strings = typeof mk;
