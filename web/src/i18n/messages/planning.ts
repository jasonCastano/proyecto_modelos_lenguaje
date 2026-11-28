/**
 * Textos del área «planning» (spec 039). El inglés se declara con el tipo del español: si le falta o le sobra una
 * clave, no compila (FR-012). Inglés americano según specs/039-sitio-ingles/copy-en.md.
 *
 * Solo textos fijos del cliente: lo que manda el servidor (etiquetas, unidades de los compromisos, explicaciones,
 * supuestos, mensajes de error de la API) no se traduce aquí.
 */
const es = {
  // Página (pages/Planning.tsx)
  title: "Planificación industrial",
  lead: "Cuánta caña va a azúcar, a etanol y a energía esta semana, con los compromisos a la vista.",
  computing: "Calculando el plan…",
  computed: "Plan calculado",
  comparing: "Comparando con el plan base…",
  comparisonReady: "Comparación lista",
  loadingState: "Cargando el estado de la planta…",
  recommended: "Plan recomendado",
  explain: "Explicar con el agente",
  explainMessage: (scenario: string, planId: string) =>
    `Explica el plan recomendado para este escenario: ${scenario}. ` +
    `Usa los datos de la planta de esta semana (plan_id ${planId}).`,
  planError: "No se pudo calcular el plan. Revisa la conexión y vuelve a intentarlo.",

  // Formato compartido (lib/planningFormat.ts)
  percent: (value: string) => `${value} %`,
  millions: (value: string) => `COP ${value} millones`,
  millionWord: "millones",
  products: {
    sugar: "Azúcar",
    ethanol: "Etanol",
    power: "Energía exportada",
  } as Record<string, string>,
  areas: {
    molino: "Molienda",
    destileria: "Destilería",
    caldera: "Calderas",
    turbogenerador: "Turbogenerador",
  } as Record<string, string>,
  scenarioLabels: {
    cane_delta_pct: "Caña disponible",
    cane_quality: "Calidad de la caña (pol %)",
    price_sugar_pct: "Precio del azúcar",
    price_ethanol_pct: "Precio del etanol",
    price_power_pct: "Precio de la energía",
    steam_limit: "Vapor máximo (t/semana)",
  } as Record<string, string>,
  // Texto del escenario para «Explicar con el agente»
  describe: {
    pct: (label: string, value: string) => `${label} ${value} %`,
    cane: "caña",
    quality: (value: string) => `calidad ${value} pol`,
    sugarPrice: "precio del azúcar",
    ethanolPrice: "precio del etanol",
    powerPrice: "precio de la energía",
    steam: (value: string) => `vapor máximo ${value} t`,
    prioritizePower: "priorizando energía",
    empty: "la caña y los precios de la semana",
  },

  // Flujo de caña (components/planning/CaneFlow.tsx)
  flow: {
    infeasible:
      "No hay un plan que cumpla todos los compromisos. Estos son los faltantes, por prioridad.",
    title: (week: string) => `Reparto de la caña, semana ${week}`,
    sources: {
      sugar: "caña a la línea de azúcar",
      ethanol: "caña a jugo para etanol",
      power: "bagazo quemado para vapor y energía",
    } as Record<string, string>,
    bandDesc: (source: string, tons: string, share: string | null) =>
      `${source}: ${tons} t${share === null ? "" : ` (${share} %)`}`,
    production: (sugar: string, ethanol: string, power: string) =>
      `Producción: ${sugar} t de azúcar, ${ethanol} L de etanol y ${power} MWh exportados.`,
    bagasse: (tons: string) => `${tons} t de bagazo`,
    caneShare: (tons: string, share: string) => `${tons} t de caña · ${share} %`,
    tableToggle: "Ver las cifras en tabla",
    colDestination: "Destino",
    colTons: "Toneladas",
    colProduction: "Producción",
  },

  // Libro de compromisos (components/planning/CommitmentLedger.tsx)
  ledger: {
    title: "Libro de compromisos",
    party: (counterparty: string, priority: number) => `${counterparty}, prioridad ${priority}`,
    meetsBy: (margin: string) => `cumple +${margin} %`,
    meetsExactly: "cumple justo",
    missing: (quantity: string, unit: string) => `falta ${quantity} ${unit}`,
  },

  // Comparación (components/planning/ComparisonView.tsx)
  comparison: {
    title: "Frente al plan base",
    caption: "Diferencias entre el escenario y el plan base",
    colConcept: "Concepto",
    colBase: "Plan base",
    colScenario: "Escenario",
    colDelta: "Diferencia",
    caneToSugar: "Caña a azúcar",
    caneToEthanol: "Caña a etanol",
    pointsToSugar: (points: string) => `${points} puntos a azúcar`,
    pointsToEthanol: (points: string) => `${points} puntos a etanol`,
    commitmentOf: (product: string) => `Compromiso de ${product.toLowerCase()}`,
    meets: "cumple",
    missing: (gap: string, unit: string) => `falta ${gap} ${unit}`,
    noChange: "sin cambio",
    startsMeeting: "pasa a cumplir",
    stopsMeeting: "deja de cumplir",
    margin: "Margen",
  },

  // Resumen del plan (components/planning/PlanSummary.tsx)
  summary: {
    whyTitle: "Por qué este plan",
    missingTitle: "Qué falta",
    weekMargin: "Margen de la semana: ",
    shortfall: (commitmentId: string) => `${commitmentId}: faltan `,
    bindingLead: "Lo que limita: ",
    bindingValue: ". Cada unidad que se relaje vale ",
    alternative: (name: string) => `Alternativa «${name}»: margen `,
    violations: (list: string) => `; incumple: ${list}`,
    assumptions: "Supuestos del modelo",
    decisionPhrase: "El agente recomienda; el equipo de planta decide.",
  },

  // Estado de la planta (components/planning/PlantStatePanel.tsx)
  plant: {
    title: "Estado de la planta",
    meta: (week: string, version: string, label: string) =>
      `Semana ${week}, versión ${version}. ${label}.`,
    caneAvailable: "Caña disponible",
    quality: "Calidad",
    capacity: (area: string, percent: number) => `${area} al ${percent} %`,
    inventory: {
      sugar_t: "Azúcar en bodega (t)",
      ethanol_l: "Etanol en tanques (L)",
      molasses_t: "Miel (t)",
    } as Record<string, string>,
  },

  // Guardar propuesta (components/planning/ProposalDialog.tsx)
  proposal: {
    save: "Guardar propuesta",
    yes: "Sí, guardar",
    no: "No",
    error: "No se pudo completar la acción. Vuelve a intentarlo.",
  },

  // Escenario (components/planning/ScenarioForm.tsx)
  scenario: {
    title: "Escenario de la semana",
    hints: {
      cane_delta_pct: "−15 significa 15 % menos caña",
      cane_quality: "Sacarosa aparente de la caña",
      price_sugar_pct: "Cambio sobre el precio de referencia",
      price_ethanol_pct: "Cambio sobre el precio de referencia",
      price_power_pct: "Cambio sobre el precio de referencia",
      steam_limit: "Solo puede bajar la capacidad de las calderas",
    } as Record<string, string>,
    percentSuffix: " %",
    rangeAtLeast: (min: string) => `Usa un valor de ${min} o más`,
    rangeBetween: (min: string, max: string) => `Usa un valor entre ${min} y ${max}`,
    noLimit: "sin límite",
    priority: "Prioridad",
    priorityMargin: "Mejor margen",
    priorityPower: "Más energía para la red",
    calculate: "Calcular plan",
    compare: "Comparar con el plan base",
  },
};

export type PlanningMessages = typeof es;

const en: PlanningMessages = {
  title: "Production planning",
  lead: "How much sugarcane goes to sugar, ethanol and energy this week, with commitments in plain view.",
  computing: "Calculating the plan…",
  computed: "Plan calculated",
  comparing: "Comparing with the base plan…",
  comparisonReady: "Comparison ready",
  loadingState: "Loading the plant status…",
  recommended: "Recommended plan",
  explain: "Explain with the agent",
  explainMessage: (scenario: string, planId: string) =>
    `Explain the recommended plan for this scenario: ${scenario}. ` +
    `Use this week's plant data (plan_id ${planId}).`,
  planError: "We couldn't calculate the plan. Check your connection and try again.",

  percent: (value: string) => `${value}%`,
  millions: (value: string) => `COP ${value} million`,
  millionWord: "million",
  products: {
    sugar: "Sugar",
    ethanol: "Ethanol",
    power: "Exported energy",
  },
  areas: {
    molino: "Milling",
    destileria: "Distillery",
    caldera: "Boilers",
    turbogenerador: "Turbine generator",
  },
  scenarioLabels: {
    cane_delta_pct: "Available sugarcane",
    cane_quality: "Sugarcane quality (pol %)",
    price_sugar_pct: "Sugar price",
    price_ethanol_pct: "Ethanol price",
    price_power_pct: "Energy price",
    steam_limit: "Maximum steam (t/week)",
  },
  describe: {
    pct: (label: string, value: string) => `${label} ${value}%`,
    cane: "sugarcane",
    quality: (value: string) => `quality ${value} pol`,
    sugarPrice: "sugar price",
    ethanolPrice: "ethanol price",
    powerPrice: "energy price",
    steam: (value: string) => `maximum steam ${value} t`,
    prioritizePower: "prioritizing energy",
    empty: "this week's sugarcane and prices",
  },

  flow: {
    infeasible: "No plan meets every commitment. These are the shortfalls, by priority.",
    title: (week: string) => `Sugarcane split, week ${week}`,
    sources: {
      sugar: "sugarcane to the sugar line",
      ethanol: "sugarcane to juice for ethanol",
      power: "bagasse burned for steam and energy",
    },
    bandDesc: (source: string, tons: string, share: string | null) =>
      `${source}: ${tons} t${share === null ? "" : ` (${share}%)`}`,
    production: (sugar: string, ethanol: string, power: string) =>
      `Production: ${sugar} t of sugar, ${ethanol} L of ethanol and ${power} MWh exported.`,
    bagasse: (tons: string) => `${tons} t of bagasse`,
    caneShare: (tons: string, share: string) => `${tons} t of sugarcane · ${share}%`,
    tableToggle: "Show the figures as a table",
    colDestination: "Destination",
    colTons: "Tons",
    colProduction: "Production",
  },

  ledger: {
    title: "Commitment ledger",
    party: (counterparty: string, priority: number) => `${counterparty}, priority ${priority}`,
    meetsBy: (margin: string) => `met +${margin}%`,
    meetsExactly: "met exactly",
    missing: (quantity: string, unit: string) => `short ${quantity} ${unit}`,
  },

  comparison: {
    title: "Compared with the base plan",
    caption: "Differences between the scenario and the base plan",
    colConcept: "Item",
    colBase: "Base plan",
    colScenario: "Scenario",
    colDelta: "Difference",
    caneToSugar: "Sugarcane to sugar",
    caneToEthanol: "Sugarcane to ethanol",
    pointsToSugar: (points: string) => `${points} points to sugar`,
    pointsToEthanol: (points: string) => `${points} points to ethanol`,
    commitmentOf: (product: string) => `${product} commitment`,
    meets: "met",
    missing: (gap: string, unit: string) => `short ${gap} ${unit}`,
    noChange: "no change",
    startsMeeting: "now met",
    stopsMeeting: "no longer met",
    margin: "Margin",
  },

  summary: {
    whyTitle: "Why this plan",
    missingTitle: "What's missing",
    weekMargin: "Margin for the week: ",
    shortfall: (commitmentId: string) => `${commitmentId}: short by `,
    bindingLead: "What limits the plan: ",
    bindingValue: ". Each unit of slack is worth ",
    alternative: (name: string) => `Alternative "${name}": margin `,
    violations: (list: string) => `; breaks: ${list}`,
    assumptions: "Model assumptions",
    decisionPhrase: "The agent recommends; the plant team decides.",
  },

  plant: {
    title: "Plant status",
    meta: (week: string, version: string, label: string) =>
      `Week ${week}, version ${version}. ${label}.`,
    caneAvailable: "Available sugarcane",
    quality: "Quality",
    capacity: (area: string, percent: number) => `${area} at ${percent}%`,
    inventory: {
      sugar_t: "Sugar in the warehouse (t)",
      ethanol_l: "Ethanol in tanks (L)",
      molasses_t: "Molasses (t)",
    },
  },

  proposal: {
    save: "Save proposal",
    yes: "Yes, save",
    no: "No",
    error: "We couldn't complete that action. Try again.",
  },

  scenario: {
    title: "This week's scenario",
    hints: {
      cane_delta_pct: "−15 means 15% less sugarcane",
      cane_quality: "Apparent sucrose content of the sugarcane",
      price_sugar_pct: "Change from the reference price",
      price_ethanol_pct: "Change from the reference price",
      price_power_pct: "Change from the reference price",
      steam_limit: "Can only lower the boiler capacity",
    },
    percentSuffix: "%",
    rangeAtLeast: (min: string) => `Use a value of ${min} or more`,
    rangeBetween: (min: string, max: string) => `Use a value between ${min} and ${max}`,
    noLimit: "no limit",
    priority: "Priority",
    priorityMargin: "Best margin",
    priorityPower: "More energy for the grid",
    calculate: "Calculate plan",
    compare: "Compare with the base plan",
  },
};

export const planning = { es, en };
