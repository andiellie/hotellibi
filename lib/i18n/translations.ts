export type Language = 'es' | 'en'

export type Translations = {
  nav: {
    features: string
    testimonials: string
    demo: string
    login: string
    requestAccess: string
  }
  preloader: {
    label: string
    skip: string
    scene1: string[]
    caption: string
    captions: string[]
    tags: string[]
    scene3: string[]
  }
  hero: {
    title: string
    subtitle: string
    cta: string
  }
  features: {
    heading: string
    subheading: string
    items: { title: string; description: string }[]
  }
  dashboardTour: {
    heading: string
    body: string
    steps: { title: string; body: string; tip: string }[]
    kpiTips: string[]
    guiding: string
    paused: string
    stop: string
    resume: string
    stepLabel: string
    scrollHint: string
    note: string
  }
  metrics: {
    eyebrow: string
    heading: string
    body: string
    pick: string
    startHint: string
    cards: { title: string; body: string; tip: string }[]
  }
  clients: {
    heading: string
  }
  testimonials: {
    heading: string
    label: string
    pause: string
    play: string
    goTo: string
    items: { quote: string; name: string; role: string; initials: string }[]
  }
  bigStatement: {
    line1: string
    line2: string
  }
  finalCta: {
    title: string
    subtitle: string
    cta: string
  }
  demoModal: { title: string; text: string; cta: string; dismiss: string; close: string }
  demoBooking: {
    titleBold: string
    titleNormal: string
    description: string
    checklist: string[]
    checklistLabel: string
    waitlistNote: string
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    pmsLabel: string
    pmsPlaceholder: string
    pmsOther: string
    pmsOtherPlaceholder: string
    emailInvalid: string
    waitlistAccept: string
    submit: string
    submitOpening: string
    formNote: string
    legalNotice: string
    legalNoticeLink: string
    confirmedTitle: string
    confirmedMessage: string
  }
  whatsapp: {
    label: string
    message: string
  }
  notFound: {
    title: string
    body: string
    back: string
  }
  footer: {
    tagline: string
    menu: string
    bookDemo: string
    privacy: string
    terms: string
    contact: string
    relatedProducts: string
    bens: string
    partnerAccess: string
    rights: string
    productOf: string
    faq: string
  }
  faqPage: {
    title: string
    intro: string
    backHome: string
    items: { q: string; a: string }[]
    ctaTitle: string
    ctaButton: string
  }
  legalPage: {
    privacyTab: string
    termsTab: string
    privacyTitle: string
    privacyUpdated: string
    privacyBody: string[]
    rights: { title: string; intro: string; items: string[]; how: string; cta: string; mailSubject: string; aaip: string }
    termsTitle: string
    termsUpdated: string
    termsBody: string[]
  }
}

export const translations: Record<Language, Translations> = {
  es: {
    nav: {
      features: 'Features',
      testimonials: 'Testimonios',
      demo: 'Agendá una demo',
      login: 'Login',
      requestAccess: 'Solicitar acceso',
    },
    preloader: {
      label: 'Introducción de HotelliBI',
      skip: 'Saltar intro',
      scene1: ['Por la mañana,', 'tenés control total de tu hotel.'],
      caption: 'Ocupación: cuántas habitaciones vendiste.',
      captions: ['Ocupación: cuántas habitaciones vendiste.', 'Tarifa: a cuánto vendiste cada una.', 'Barras: cada día, contra el año pasado.'],
      tags: ['Ocupación', 'Tarifa', 'Cada día'],
      scene3: ['Y ya sabés cómo amaneció', 'tu hotel.'],
    },
    hero: {
      title: 'Inteligencia de negocios visual para hoteles.',
      subtitle:
        'Conectamos tu PMS y ves la ocupación, el ADR y el RevPAR de tu hotel en una sola pantalla. Cada lunes te llega al correo el reporte listo para fijar tarifas y comparar con el año anterior.',
      cta: 'Agendá tu demo',
    },
    features: {
      heading: 'Menos tiempo armando reportes. Más tiempo para decidir.',
      subheading:
        'Tomá el control de tu ocupación y tarifa promedio sin pelearte con hojas de cálculo ni presupuestos irreales.',
      items: [
        {
          title: 'Cómo viene tu mes',
          description:
            'Ocupación, ADR, RevPAR y revenue del mes podés hacer una comparación contra el mismo mes del año pasado, en una sola pantalla.',
        },
        {
          title: 'Tu hotel contra el mercado',
          description:
            'Tu ocupación y tu tarifa frente a la competencia, para saber si estás vendiendo bien o dejando plata sobre la mesa.',
        },
        {
          title: 'El pickup, día a día',
          description:
            'La línea de tiempo muestra cómo se fue llenando cada fecha, para ajustar precios a tiempo.',
        },
      ],
    },
    dashboardTour: {
      heading: 'Un recorrido por tu dashboard.',
      body: 'Descubrilo paso a paso. Cada tramo te lleva a una parte del dashboard real de HotelliBI: seguí scrolleando para conocerlo completo.',
      kpiTips: ['Ocupación', 'Tarifa promedio (ADR)', 'RevPAR', 'Revenue'],
      steps: [
        { title: 'Tu lobby, en una pantalla.', tip: '', body: 'Elegí el mes, el día o el año y hacé tus comparaciones: indicadores arriba, ocupación día por día en el medio y el historial abajo.' },
        { title: 'Leé rápido cómo va tu hotel.', tip: 'Indicadores del mes', body: 'Ocupación, tarifa promedio, RevPAR y revenue del mes. Cada uno trae su diferencia contra el mismo mes del año anterior.' },
        { title: 'Cada barra es un día.', tip: 'Naranja 2026, gris 2025', body: 'En naranja, diciembre de 2026. En gris, diciembre de 2025. Las fechas en rojo marcan las noches de viernes y sábado.' },
        { title: 'Pasá el cursor y mirá el día.', tip: 'Detalle del día', body: 'El **11 de diciembre**: la ocupación contra el año pasado, con su **ADR**, **RevPAR** y **revenue** del día.' },
        { title: 'Conjuntos listos para usar.', tip: 'Argentina o CABA', body: 'Compará tu hotel contra sets ya armados, como **Argentina** o **CABA**. Elegí uno y listo, sin cargar nada.' },
        { title: 'Compará contra tu competencia.', tip: 'Comp set', body: 'Pasá a **Comp set** y elegí contra quién medirte: Argentina, CABA o el grupo de hoteles que vos definas.' },
        { title: 'Cambiá el set, cambia la lectura.', tip: 'CABA, 5 hoteles', body: 'Contra **CABA** tu ocupación se compara con la del grupo elegido. Los días futuros quedan en blanco hasta que ocurran.' },
        { title: 'Volvé en el tiempo.', tip: 'Play ▶', body: 'La **línea de tiempo** recorre las fechas de carga para ver cómo evolucionó el pickup. Arrastrá, reproducí o saltá a una fecha.' },
        { title: 'Elegí qué mirar.', tip: 'Propiedad, mes y benchmark', body: 'Cambiá la **propiedad** y el **mes**. En **Benchmark** comparás contra el mismo mes del año anterior o contra tu comp set.' },
      ],
      guiding: 'HotelliBI te está guiando…',
      paused: 'Guía en pausa',
      stop: 'Detener',
      resume: 'Retomar',
      stepLabel: 'Paso',
      scrollHint: 'Bajá para ver el siguiente paso',
      note: 'Datos informativos: son ficticios y solo sirven para mostrar cómo funciona HotelliBI.',
    },
    metrics: {
      eyebrow: 'Métricas clave',
      heading: 'Tres números para leer tu hotel.',
      body: 'Tocá una tarjeta y te mostramos dónde está en el dashboard.',
      pick: 'Elegí una métrica',
      startHint: 'Tocá una tarjeta para comenzar',
      cards: [
        { title: 'Ocupación', tip: 'Ocupación', body: 'Es el porcentaje de habitaciones vendidas sobre las disponibles. En diciembre, 90,4 %. Abajo, cada barra muestra el valor de un día.' },
        { title: 'Tarifa promedio (ADR)', tip: 'Tarifa promedio (ADR)', body: 'Es cuánto ingresa, en promedio, por cada habitación vendida: 269,20 US$. Sube cuando vendés mejor, no solo más.' },
        { title: 'Resultados del año anterior (YoY)', tip: 'Contra diciembre de 2025', body: 'Cada indicador trae su variación contra diciembre de 2025, en verde si mejora y en rojo si baja. Las barras grises son el año anterior.' },
      ],
    },
    clients: {
      heading: 'Estos hoteles ya arrancan la semana con HotelliBI',
    },
    testimonials: {
      heading: 'Lo que cuentan quienes ya deciden con HotelliBI',
      label: 'Testimonios de clientes',
      pause: 'Pausar testimonios',
      play: 'Reanudar testimonios',
      goTo: 'Ver testimonio',
      items: [
      {
        quote:
          'Antes tardaba horas armando planillas para comparar la ocupación y la tarifa contra el año anterior. Con hotelliBI abro el dashboard un lunes a la mañana y ya tengo todo el panorama: ocupación, ADR, RevPAR y cómo estamos parados frente a la competencia. Automatizamos algo que nos consumía medio día por semana y ahora tomamos decisiones de tarifa mucho más rápido.',
        name: 'Ezequiel',
        role: 'Gerente, Hotel Plaza Canning',
        initials: 'E',
      },
      {
        quote:
          'Lo que más valoro de hotelliBI es lo simple que es interpretarlo: no necesito ser analista de datos para entender si estamos mejor o peor que el mes pasado. El equipo de recepción y hasta el dueño del hotel entran al mismo dashboard y hablan el mismo idioma. Pasamos de discutir números en reuniones interminables a resolverlo en cinco minutos.',
        name: 'Valentina Suárez',
        role: 'Directora de Operaciones, Ñikén Hotel & Spa',
        initials: 'VS',
      },
      ],
    },
    bigStatement: {
      line1: 'Dejá de adivinar.',
      line2: 'Decidí con los números a la vista.',
    },
    finalCta: {
      title: 'Dejá de adivinar. Decidí con los números a la vista.',
      subtitle: 'Ocupación, ADR y RevPAR de tu hotel, claros en una sola pantalla.',
      cta: 'Agendá tu demo',
    },
    demoModal: {
      title: 'Quiero unirme a la lista de espera',
      text: 'Dejanos tu correo para contactarte.',
      cta: 'Unirme a la lista',
      dismiss: 'Ahora no',
      close: 'Cerrar',
    },
    demoBooking: {
      titleBold: 'Cada lunes, tu hotel',
      titleNormal: 'en un reporte listo para decidir',
      description:
        'En la demo te mostramos cómo HotelliBI se conecta a tu PMS y qué reporte te va a llegar cada semana.',
      checklistLabel: 'Qué vas a ver en la demo',
      checklist: [
        'Se conecta con los principales PMS del mercado.',
        'La implementación no frena la operación del hotel.',
        'Un reporte semanal en tu correo, listo para comparar contra el año anterior.',
      ],
      waitlistNote:
        'HotelliBI se lanza mercado por mercado. Sumá tu hotel a la lista de espera y te avisamos apenas esté disponible en el tuyo.',
      nameLabel: 'Nombre completo',
      namePlaceholder: 'Ej. Carlos Mendoza',
      emailLabel: 'Correo electrónico corporativo',
      pmsLabel: '¿Cuál es tu PMS?',
      pmsPlaceholder: 'Elegí una opción',
      pmsOther: 'Otro',
      pmsOtherPlaceholder: '(especificá)',
      emailInvalid: 'Ingresá un correo válido (ej: nombre@hotel.com).',
      waitlistAccept: 'Aceptar',
      submit: 'Agendar mi demo',
      submitOpening: 'Abriendo calendario…',
      formNote: 'Usamos tus datos solo para coordinar la demo.',
      legalNotice:
        'Tus datos se tratan conforme a la Ley N.º 25.326 de Protección de los Datos Personales.',
      legalNoticeLink: 'Leé la política de datos completa',
      confirmedTitle: 'Ya estás en la lista.',
      confirmedMessage: 'Recibimos tus datos. Te escribimos pronto para coordinar tu demo.',
    },
    whatsapp: {
      label: 'Escribinos por WhatsApp',
      message: 'Hola, me interesa HotelliBI y quiero agendar una demo.',
    },
    notFound: {
      title: 'Esta página no existe.',
      body: 'Puede que el link esté mal escrito o que la página se haya movido.',
      back: 'Volver al inicio',
    },
    footer: {
      tagline: 'Inteligencia de negocios visual para hoteles.',
      menu: 'Menú',
      bookDemo: 'Agendar demo',
      privacy: 'Política de privacidad',
      terms: 'Términos de servicio',
      contact: 'Contacto',
      relatedProducts: 'Productos relacionados',
      bens: 'BENS',
      partnerAccess: 'Acceso para socios',
      rights: '© 2026 HotelliBI. Todos los derechos reservados.',
      productOf: 'Un producto de',
      faq: 'Preguntas frecuentes',
    },
    faqPage: {
      title: 'Preguntas frecuentes',
      intro: 'Lo que más nos preguntan los hoteles antes de empezar. Si tu duda no está acá, escribinos.',
      backHome: 'Volver al inicio',
      items: [
        {
          q: '¿Qué es HotelliBI?',
          a: 'Es una plataforma que se conecta a tu PMS y te muestra la ocupación, el ADR y el RevPAR de tu hotel en una sola pantalla. Además, cada semana te llega un reporte por correo sin que tengas que armarlo.',
        },
        {
          q: '¿Qué números voy a ver?',
          a: 'Ocupación, ADR, RevPAR y revenue del mes, comparados contra el mismo mes del año pasado. También ves la ocupación día por día y el pickup en una línea de tiempo, para entender cómo se fue llenando cada fecha.',
        },
        {
          q: '¿Cómo se conecta con mi hotel?',
          a: 'HotelliBI se conecta a tu PMS. En el formulario de demo nos contás cuál usás y, en la reunión, te explicamos cómo sería la conexión en tu caso.',
        },
        {
          q: '¿Puedo compararme con la competencia?',
          a: 'Sí. Podés medir tu ocupación y tu tarifa contra un comp set: hay conjuntos predefinidos, como Argentina o CABA, para saber si estás vendiendo bien o dejando plata sobre la mesa.',
        },
        {
          q: '¿Cuándo llega el reporte?',
          a: 'Cada semana, en tu correo. La idea es que arranques el lunes con el panorama del hotel ya listo para decidir.',
        },
        {
          q: '¿Los datos de mi hotel son míos?',
          a: 'Sí. Los datos operativos que conectás son de tu propiedad, los usamos solo para generar los reportes de tu cuenta y no los vendemos ni los compartimos con terceros con fines publicitarios. Más detalle en la Política de Privacidad.',
        },
        {
          q: '¿Cómo pido una demo?',
          a: 'Completá el formulario de la página con tu nombre, tu correo corporativo y el PMS que usás. Nos ponemos en contacto para agendar la demo.',
        },
      ],
      ctaTitle: '¿Querés verlo con los datos de tu hotel?',
      ctaButton: 'Agendá tu demo',
    },
    legalPage: {
      privacyTab: 'Política de Privacidad',
      termsTab: 'Términos de Servicio',
      privacyTitle: 'Política de Privacidad',
      privacyUpdated: 'Última actualización: diciembre de 2026',
      privacyBody: [
        'En HotelliBI recopilamos únicamente los datos necesarios para operar el servicio: información de contacto que nos proporcionás al agendar una demo (nombre, correo electrónico corporativo y el PMS que utilizás) y los datos operativos que tu hotel conecta a la plataforma para generar los reportes y dashboards.',
        'Usamos esta información exclusivamente para brindarte el servicio, comunicarnos con vos sobre tu cuenta o demo, y mejorar el producto. No vendemos ni compartimos tus datos con terceros con fines publicitarios.',
        'Los datos operativos de tu hotel (ocupación, tarifas, RevPAR y métricas similares) son de tu propiedad. Los procesamos únicamente para generar los reportes de tu cuenta y no los utilizamos para ningún otro fin sin tu consentimiento.',
        'Tratamos tus datos personales conforme a la Ley N.º 25.326 de Protección de los Datos Personales de la República Argentina, su decreto reglamentario N.º 1558/2001 y las normas de la Agencia de Acceso a la Información Pública (AAIP).',
        'Los datos que te pedimos al agendar una demo (nombre, correo corporativo y PMS) son necesarios para coordinarla: si no los proporcionás, no vamos a poder agendarla. Al enviar el formulario nos das tu consentimiento libre, expreso e informado para tratarlos con esa finalidad.',
        'Esta política puede actualizarse a medida que el producto evoluciona. Te notificaremos ante cualquier cambio significativo.',
      ],
      rights: {
        title: '¿Querés acceder, corregir o revocar tus datos?',
        intro: 'Sos el titular de tus datos personales y la Ley N.º 25.326 te da derechos sobre ellos. Ejercerlos es gratis y simple: mandanos un correo.',
        items: [
          'Acceso (art. 14): pedinos saber qué datos tuyos tenemos y para qué los usamos. Es gratuito a intervalos no inferiores a seis meses, salvo que acredites un interés legítimo. Respondemos dentro de los 10 días corridos.',
          'Rectificación y actualización (art. 16): si tus datos son inexactos o están desactualizados, los corregimos. Respondemos dentro de los 5 días hábiles.',
          'Supresión y baja (art. 16): podés pedir que borremos tus datos cuando ya no sean necesarios para la finalidad con la que los recibimos, o retirar tu consentimiento. Respondemos dentro de los 5 días hábiles.',
        ],
        how: 'Cómo hacerlo: escribinos a contacto@hotellibi.com desde el correo con el que agendaste tu demo, con tu nombre y qué querés hacer (acceder, rectificar o suprimir tus datos).',
        cta: 'Enviar correo a contacto@hotellibi.com',
        mailSubject: 'Ejercicio de derechos sobre mis datos personales',
        aaip: 'Si no te respondemos o no estás conforme, podés reclamar ante la Agencia de Acceso a la Información Pública (AAIP), órgano de control de la Ley N.º 25.326. Más información en argentina.gob.ar/aaip.',
      },
      termsTitle: 'Términos de Servicio',
      termsUpdated: 'Última actualización: enero de 2026',
      termsBody: [
        'Al acceder a la lista de espera o usar HotelliBI, aceptás estos términos. Si no estás de acuerdo, te pedimos que no utilices el servicio.',
        'HotelliBI es una plataforma visual de inteligencia de negocios para hoteles, actualmente en etapa de lanzamiento gradual por mercado. La disponibilidad de funciones puede variar mientras el producto está en esta etapa.',
        'Sos responsable de la exactitud de los datos que conectás o cargás a la plataforma, y de mantener la confidencialidad de las credenciales de acceso a tu cuenta.',
        'Nos esforzamos por mantener el servicio disponible y preciso, pero no garantizamos disponibilidad ininterrumpida. No nos hacemos responsables por decisiones comerciales tomadas exclusivamente en base a los reportes de la plataforma.',
        'Podemos actualizar estos términos con el tiempo. El uso continuado del servicio después de una actualización implica la aceptación de los nuevos términos.',
      ],
    },
  },
  en: {
    nav: {
      features: 'Features',
      testimonials: 'Testimonials',
      demo: 'Book a demo',
      login: 'Login',
      requestAccess: 'Request access',
    },
    preloader: {
      label: 'HotelliBI intro',
      skip: 'Skip intro',
      scene1: ['In the morning,', 'you have total control of your hotel.'],
      caption: 'Occupancy: how many rooms you sold.',
      captions: ['Occupancy: how many rooms you sold.', 'Rate: how much you sold each one for.', 'Bars: every day, against last year.'],
      tags: ['Occupancy', 'Rate', 'Every day'],
      scene3: ['And you already know how', 'your hotel woke up.'],
    },
    hero: {
      title: 'Visual business intelligence for hotels.',
      subtitle:
        'We connect to your PMS and you see your hotel\'s occupancy, ADR and RevPAR on one screen. Every Monday a report lands in your inbox, ready for setting rates and comparing against last year.',
      cta: 'Book your demo',
    },
    features: {
      heading: 'Less time building reports. More time to decide.',
      subheading:
        'Take control of your occupancy and average rate without fighting spreadsheets or unrealistic budgets.',
      items: [
        {
          title: 'How your month is going',
          description:
            'Occupancy, ADR, RevPAR and revenue for the month against the same month last year, on a single screen.',
        },
        {
          title: 'Your hotel against the market',
          description:
            'Your occupancy and rate against your comp set, so you know whether you are selling well or leaving money on the table.',
        },
        {
          title: 'Pickup, day by day',
          description:
            'The timeline shows how each date filled up, so you can adjust prices in time and not at month end.',
        },
      ],
    },
    dashboardTour: {
      heading: 'A tour of your dashboard.',
      body: "Discover it step by step. Each stretch takes you to a part of HotelliBI's real dashboard: keep scrolling to see all of it.",
      kpiTips: ['Occupancy', 'Average rate (ADR)', 'RevPAR', 'Revenue'],
      steps: [
        { title: 'Your lobby, on one screen.', tip: '', body: 'Pick the month, day or year and make your comparisons: indicators on top, day-by-day occupancy in the middle and history below.' },
        { title: 'See how your hotel is doing, fast.', tip: 'Monthly indicators', body: 'Occupancy, average rate, RevPAR and revenue for the month. Each one shows its change against the same month last year.' },
        { title: 'Each bar is a day.', tip: 'Orange 2026, grey 2025', body: 'Orange is December 2026. Grey is December 2025. Dates in red mark Friday and Saturday nights.' },
        { title: 'Hover to see the day.', tip: 'Day detail', body: '**December 11**: occupancy against last year, with that day’s **ADR**, **RevPAR** and **revenue**.' },
        { title: 'Ready-made sets.', tip: 'Argentina or CABA', body: 'Compare your hotel against ready-made sets, like **Argentina** or **CABA**. Pick one, with nothing to set up.' },
        { title: 'Compare against your competition.', tip: 'Comp set', body: 'Switch to **Comp set** and pick who to measure against: Argentina, CABA or a group of hotels you define.' },
        { title: 'Change the set, change the read.', tip: 'CABA, 5 hotels', body: 'Against **CABA** your occupancy is compared with the chosen group. Future days stay blank until they happen.' },
        { title: 'Go back in time.', tip: 'Play ▶', body: 'The **timeline** steps through load dates so you can see how pickup evolved. Drag, play or jump to a date.' },
        { title: 'Choose what to look at.', tip: 'Property, month and benchmark', body: 'Change the **property** and the **month**. In **Benchmark** you compare against the same month last year or against your comp set.' },
      ],
      guiding: 'HotelliBI is guiding you…',
      paused: 'Guide paused',
      stop: 'Stop',
      resume: 'Resume',
      stepLabel: 'Step',
      scrollHint: 'Scroll down for the next step',
      note: 'Sample data: fictional figures, shown only to illustrate how HotelliBI works.',
    },
    metrics: {
      eyebrow: 'Key metrics',
      heading: 'Three numbers to read your hotel.',
      body: 'Tap a card and we show you where it lives in the dashboard.',
      pick: 'Pick a metric',
      startHint: 'Tap a card to start',
      cards: [
        { title: 'Occupancy', tip: 'Occupancy', body: 'The share of available rooms you sold. In December, 90.4%. Below, each bar shows one day.' },
        { title: 'Average rate (ADR)', tip: 'Average rate (ADR)', body: 'What each sold room brings in on average: US$269.20. It rises when you sell better, not just more.' },
        { title: 'Year-over-year results (YoY)', tip: 'Against December 2025', body: 'Every KPI shows its change against December 2025: green when it improves, red when it drops. Grey bars are last year.' },
      ],
    },
    clients: {
      heading: 'These hotels already start their week with HotelliBI',
    },
    testimonials: {
      heading: 'What teams already deciding with HotelliBI say',
      label: 'Customer testimonials',
      pause: 'Pause testimonials',
      play: 'Resume testimonials',
      goTo: 'Show testimonial',
      items: [
      {
        quote:
          "I used to spend hours building spreadsheets just to compare occupancy and rate against last year. With hotelliBI I open the dashboard on a Monday morning and I already have the full picture: occupancy, ADR, RevPAR, and where we stand against the competition. We automated something that used to eat up half a day every week, and now we make pricing decisions much faster.",
        name: 'Ezequiel',
        role: 'Manager, Hotel Plaza Canning',
        initials: 'E',
      },
      {
        quote:
          "What I value most about hotelliBI is how easy it is to read: I don't need to be a data analyst to understand whether we're doing better or worse than last month. The front desk team and even the hotel owner log into the same dashboard and speak the same language. We went from arguing over numbers in endless meetings to settling it in five minutes.",
        name: 'Valentina Suárez',
        role: 'Director of Operations, Ñikén Hotel & Spa',
        initials: 'VS',
      },
      ],
    },
    bigStatement: {
      line1: 'Stop guessing.',
      line2: 'Decide with the numbers in front of you.',
    },
    finalCta: {
      title: 'Stop guessing. Decide with the numbers in front of you.',
      subtitle: "Your hotel's occupancy, ADR and RevPAR, clear on one screen.",
      cta: 'Book your demo',
    },
    demoModal: {
      title: 'I want to join the waitlist',
      text: 'Leave your email and we will get in touch.',
      cta: 'Join the waitlist',
      dismiss: 'Not now',
      close: 'Close',
    },
    demoBooking: {
      titleBold: 'Every Monday, your hotel',
      titleNormal: 'in a report ready to act on',
      description:
        'In the demo we show you how HotelliBI connects to your PMS and what report you will get every week.',
      checklistLabel: 'What you will see in the demo',
      checklist: [
        'Connects with the leading PMS platforms on the market.',
        'Setup runs without pausing hotel operations.',
        'A weekly report in your inbox, ready to compare against last year.',
      ],
      waitlistNote:
        "HotelliBI is rolling out market by market. Add your hotel to the waitlist and we'll let you know as soon as it's live in yours.",
      nameLabel: 'Full name',
      namePlaceholder: 'E.g. Carlos Mendoza',
      emailLabel: 'Corporate email',
      pmsLabel: "What's your PMS?",
      pmsPlaceholder: 'Select an option',
      pmsOther: 'Other',
      pmsOtherPlaceholder: '(please specify)',
      emailInvalid: 'Enter a valid email (e.g. name@hotel.com).',
      waitlistAccept: 'Accept',
      submit: 'Book my demo',
      submitOpening: 'Opening calendar…',
      formNote: 'We only use your details to schedule the demo.',
      legalNotice:
        'Your data is handled under Argentina’s Personal Data Protection Law No. 25,326.',
      legalNoticeLink: 'Read the full data policy',
      confirmedTitle: "You're on the list.",
      confirmedMessage: "We've got your info. We'll reach out soon to schedule your demo.",
    },
    whatsapp: {
      label: 'Message us on WhatsApp',
      message: "Hi, I'm interested in HotelliBI and would like to book a demo.",
    },
    notFound: {
      title: "This page doesn't exist.",
      body: 'The link may be mistyped, or the page may have moved.',
      back: 'Back to home',
    },
    footer: {
      tagline: 'Visual business intelligence for hotels.',
      menu: 'Menu',
      bookDemo: 'Book a demo',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      contact: 'Contact',
      relatedProducts: 'Related products',
      bens: 'BENS',
      partnerAccess: 'Partner access',
      rights: '© 2026 HotelliBI. All rights reserved.',
      productOf: 'A product of',
      faq: 'FAQ',
    },
    faqPage: {
      title: 'Frequently asked questions',
      intro: 'What hotels ask us most before getting started. If your question is not here, write to us.',
      backHome: 'Back to home',
      items: [
        {
          q: 'What is HotelliBI?',
          a: 'A platform that connects to your PMS and shows your hotel’s occupancy, ADR and RevPAR on a single screen. Every week it also sends you a report by email, with no spreadsheets to build.',
        },
        {
          q: 'Which numbers will I see?',
          a: 'Occupancy, ADR, RevPAR and revenue for the month, compared with the same month last year. You also see day-by-day occupancy and pickup on a timeline, to understand how each date filled up.',
        },
        {
          q: 'How does it connect to my hotel?',
          a: 'HotelliBI connects to your PMS. In the demo form you tell us which one you use, and in the meeting we walk you through how the connection would work for you.',
        },
        {
          q: 'Can I compare myself with the competition?',
          a: 'Yes. You can measure your occupancy and rate against a comp set. There are predefined sets, such as Argentina or CABA, so you know whether you are selling well or leaving money on the table.',
        },
        {
          q: 'When does the report arrive?',
          a: 'Every week, by email. The idea is to start your Monday with the hotel’s picture ready to act on.',
        },
        {
          q: 'Is my hotel’s data mine?',
          a: 'Yes. The operating data you connect is yours. We use it only to generate your account’s reports, and we do not sell it or share it with third parties for advertising. More detail in the Privacy Policy.',
        },
        {
          q: 'How do I request a demo?',
          a: 'Fill in the form on the page with your name, corporate email and the PMS you use. We will get in touch to schedule the demo.',
        },
      ],
      ctaTitle: 'Want to see it with your hotel’s data?',
      ctaButton: 'Book your demo',
    },
    legalPage: {
      privacyTab: 'Privacy Policy',
      termsTab: 'Terms of Service',
      privacyTitle: 'Privacy Policy',
      privacyUpdated: 'Last updated: December 2026',
      privacyBody: [
        "At HotelliBI we collect only the data needed to run the service: contact information you provide when booking a demo (name, corporate email, and the PMS you use), and the operational data your hotel connects to the platform to generate reports and dashboards.",
        "We use this information solely to provide the service, communicate with you about your account or demo, and improve the product. We do not sell or share your data with third parties for advertising purposes.",
        "Your hotel's operational data (occupancy, rates, RevPAR, and similar metrics) belongs to you. We process it only to generate the reports on your account and do not use it for any other purpose without your consent.",
        "We process your personal data in accordance with Argentina's Personal Data Protection Law No. 25,326, its implementing Decree No. 1558/2001, and the rules of the Agencia de Acceso a la Información Pública (AAIP).",
        "The details we ask for when you book a demo (name, corporate email and PMS) are needed to arrange it: if you do not provide them, we will not be able to schedule it. By submitting the form you give your free, express and informed consent to process them for that purpose.",
        "This policy may be updated as the product evolves. We'll notify you of any significant changes.",
      ],
      rights: {
        title: 'Want to access, correct or revoke your data?',
        intro: 'You are the owner of your personal data and Argentina’s Law No. 25,326 gives you rights over it. Exercising them is free and simple: send us an email.',
        items: [
          'Access (art. 14): ask us what data we hold about you and what we use it for. It is free at intervals of at least six months, unless you show a legitimate interest. We reply within 10 calendar days.',
          'Rectification and update (art. 16): if your data is inaccurate or out of date, we correct it. We reply within 5 business days.',
          'Deletion and opt-out (art. 16): you can ask us to delete your data once it is no longer needed for the purpose it was collected for, or withdraw your consent. We reply within 5 business days.',
        ],
        how: 'How to do it: write to contacto@hotellibi.com from the email you used to book your demo, with your name and what you want to do (access, rectify or delete your data).',
        cta: 'Email contacto@hotellibi.com',
        mailSubject: 'Exercise of rights over my personal data',
        aaip: 'If we do not reply or you are not satisfied, you can file a complaint with the Agency for Access to Public Information (AAIP), the supervisory authority of Law No. 25,326. More information at argentina.gob.ar/aaip.',
      },
      termsTitle: 'Terms of Service',
      termsUpdated: 'Last updated: January 2026',
      termsBody: [
        "By joining the waitlist or using HotelliBI, you agree to these terms. If you don't agree, please don't use the service.",
        'HotelliBI is a visual business intelligence platform for hotels, currently in a gradual, market-by-market rollout. Feature availability may vary while the product is in this stage.',
        "You're responsible for the accuracy of the data you connect or upload to the platform, and for keeping your account credentials confidential.",
        'We work to keep the service available and accurate, but we do not guarantee uninterrupted availability. We are not responsible for business decisions made solely based on the platform\'s reports.',
        'We may update these terms over time. Continued use of the service after an update means you accept the new terms.',
      ],
    },
  },
}
