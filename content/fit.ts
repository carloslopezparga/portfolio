import type { Field } from "./projects/types";
import type { L } from "./types";

/**
 * «¿Encajo en tu oferta?»: qué piden las ofertas, con qué palabras y dónde está eso en esta web. La lee lib/fit.ts en el navegador
 * de quien pregunta, sin IA y sin enviar nada. Su página es /es/v2/encaje y /v2/fit.
 *
 * Regla de la casa: también se busca lo que no tengo. Una lista que solo reconociera lo mío daría siempre un sobresaliente.
 */
export interface Ask {
  /** Va en el enlace que se comparte: no se cambia. */
  id: string;
  name: L;
  /** Cómo lo llaman las ofertas, en los dos idiomas y separado por comas. Tildes, guiones y mayúsculas dan igual; * vale por cualquier terminación. */
  words: string;
  /** Las que solo valen con sus mayúsculas, porque en minúsculas son otra cosa: IA, BI, R. */
  exact?: string;
  /** Dónde se ve. Los proyectos concretos van primero, en este orden. */
  works?: string[];
  /** Y los que nombran una de estas herramientas en su ficha: al añadir un proyecto, entra solo. */
  uses?: string[];
  field?: Field;
  jobs?: ("prophero" | "grupo-lalala" | "induforum" | "classy-night-society")[];
  studies?: ("upm" | "cs50")[];
  volunteering?: string[];
  /** Algo más que lo respalda, detrás de los enlaces */
  also?: L;
  /** Si ya ha salido alguna de estas, esta sobra: es la misma, dicha más en general. */
  unless?: string[];
}

export const asks: Ask[] = [
  // ---- IA
  {
    id: "llm",
    name: { es: "Modelos de lenguaje y agentes", en: "Language models and agents" },
    words: "llm*, large language model*, language model*, modelo* de lenguaje, generative ai, genai, gen ai, ia generativa, inteligencia artificial generativa, openai, anthropic, claude, chatgpt, gemini, prompt engineer*, prompting, prompts, function calling, tool use, ai agent*, agente* de ia, agentes ia, agentic*, chatbot*, asistente* virtual*",
    works: ["weekly-report", "leadership-brief", "portfolio"],
    uses: ["llm-apis"],
  },
  {
    id: "ml",
    name: { es: "Aprendizaje automático", en: "Machine learning" },
    words: "machine learning, aprendizaje automatico, deep learning, aprendizaje profundo, red* neuronal*, neural network*, tensorflow, keras, scikit-learn, sklearn, computer vision, vision artificial, vision por computador, natural language processing, procesamiento del lenguaje natural, reinforcement learning, aprendizaje por refuerzo, logistic regression, regresion logistica, clasificador*, classifier*",
    exact: "ML, NLP",
    works: ["cs50-ai"],
  },
  { id: "ai", name: { es: "IA", en: "AI" }, words: "artificial intelligence, inteligencia artificial", exact: "AI, IA", field: "ai", unless: ["llm", "ml", "ai-coding"] },
  {
    id: "ai-coding",
    name: { es: "Programar con agentes", en: "Coding with agents" },
    words: "claude code, cursor, github copilot, coding agent*, vibe coding, ai-assisted cod*, ai-assisted develop*, ai coding, codex, windsurf",
    works: ["weekly-report", "motionforge", "portfolio"],
    uses: ["claude-code"],
  },

  // ---- automatización
  {
    id: "automation",
    name: { es: "Automatización de procesos", en: "Process automation" },
    words: "process automation, workflow automation, digital transformation, transformacion digital, automation*, automate*, automating, automatiz*, automatis*, workflow*, flujo* de trabajo",
    works: ["weekly-report", "payout-system", "launch-readiness"],
    field: "automation",
  },
  { id: "nocode", name: { es: "n8n y herramientas sin código", en: "n8n and no-code tools" }, words: "n8n, zapier, make.com, integromat, no-code, nocode, low-code, lowcode, power automate, rpa, uipath", uses: ["n8n"] },
  {
    id: "apis",
    name: { es: "APIs e integraciones", en: "APIs and integrations" },
    words: "api, apis, rest api*, api* rest, restful, webhook*, integrations, integraciones, system* integration, integracion de sistemas",
    works: ["weekly-report", "job-hunt-copilot", "launch-readiness", "quant-vol-stack"],
  },
  { id: "bots", name: { es: "Slack, Telegram y bots", en: "Slack, Telegram and bots" }, words: "slack, slack bot*, bot* de slack, telegram, discord, bot, bots", works: ["weekly-report", "job-hunt-copilot", "odds-arbitrage"] },
  { id: "scraping", name: { es: "Web scraping", en: "Web scraping" }, words: "scraping, web scrap*, scraper*, crawler*, crawling, beautifulsoup, selenium, puppeteer", works: ["odds-arbitrage"] },

  // ---- datos
  { id: "python", name: { es: "Python", en: "Python" }, words: "python", uses: ["python"] },
  { id: "pandas", name: { es: "pandas y NumPy", en: "pandas and NumPy" }, words: "pandas, numpy, jupyter*", works: ["cs50-ai"] },
  {
    id: "sql",
    name: { es: "SQL y bases de datos", en: "SQL and databases" },
    words: "sql, postgres*, mysql, sqlite, base* de datos, database*, supabase",
    works: ["launch-readiness", "revenue-dashboard"],
    uses: ["supabase", "SQLite"],
    studies: ["cs50"],
  },
  {
    id: "analysis",
    name: { es: "Análisis de datos", en: "Data analysis" },
    words: "data analy*, analisis de datos, analista de datos, analitica*, analytics, data-driven, data science, ciencia de datos, data scientist*, cientifico* de datos, quantitative analysis, analisis cuantitativo",
    works: ["quant-vol-stack", "revenue-dashboard"],
    field: "data",
  },
  {
    id: "pipelines",
    name: { es: "Cruzar datos de varias fuentes", en: "Joining data from several sources" },
    words: "etl, elt, data pipeline*, pipeline* de datos, data integration, integracion de datos, data quality, calidad del dato, calidad de los datos, calidad de datos, data cleaning, limpieza de datos, reconciliation*, conciliacion*",
    works: ["revenue-dashboard", "contract-revenue", "launch-readiness"],
  },
  {
    id: "dashboards",
    name: { es: "Cuadros de mando e informes", en: "Dashboards and reporting" },
    words: "dashboard*, cuadro* de mando, reporting, reportes, informes, kpi*, okr*, business intelligence",
    exact: "BI",
    works: ["revenue-dashboard", "launch-readiness", "partner-pipeline", "weekly-report"],
  },
  { id: "dataviz", name: { es: "Gráficas a medida", en: "Custom data visualisation" }, words: "d3, d3.js, data visuali*, visualizacion de datos", works: ["oleacarb", "quant-vol-stack", "revenue-dashboard"] },
  {
    id: "stats",
    name: { es: "Estadística y experimentos", en: "Statistics and experiments" },
    words: "statistic*, estadistic*, probabil*, regression*, regresion*, econometr*, a/b test*, test* a/b, ab test*, experiment* design, design of experiments, diseno de experimentos, experimentation, hypothesis test*, contraste* de hipotesis, time series, series temporales, forecast*, prevision de*, prediccion*",
    works: ["quant-vol-stack"],
    uses: ["stats"],
    also: { es: "Matrícula de Honor en Estadística y en Diseño de Experimentos y Regresión", en: "Matrícula de Honor, the top distinction, in Statistics and in Design of Experiments and Regression" },
  },
  {
    id: "quant",
    name: { es: "Mercados y quant", en: "Markets and quant" },
    words: "quant, quants, quantitative research*, quantitative trad*, quantitative develop*, quantitative financ*, finanzas cuantitativas, trading, trader*, financial market*, capital market*, mercados financieros, mercado* de capitales, market mak*, derivative*, derivados, volatil*, backtest*, hedge fund*, stochastic*, estocastic*, crypto*, cripto*, algorithmic trad*",
    works: ["quant-vol-stack", "odds-arbitrage"],
  },
  { id: "maths", name: { es: "Álgebra y ecuaciones diferenciales", en: "Linear algebra and differential equations" }, words: "linear algebra, algebra lineal, differential equations, ecuaciones diferenciales, calculus, calculo diferencial", studies: ["upm"] },
  { id: "algorithms", name: { es: "Algoritmos", en: "Algorithms" }, words: "algorithm*, algoritmo*, data structures, estructuras de datos", works: ["cs50-ai"] },
  { id: "realtime", name: { es: "Datos en tiempo real", en: "Real-time data" }, words: "real-time, realtime, tiempo real, websocket*", works: ["quant-vol-stack", "odds-arbitrage"] },
  { id: "excel", name: { es: "Excel y hojas de cálculo", en: "Excel and spreadsheets" }, words: "excel, vba, macros, google sheets, hoja* de calculo, spreadsheet*, tablas dinamicas, pivot table*, buscarv, vlookup, xlookup, ms office, microsoft office, paquete office", works: ["payout-system", "machined-part"], uses: ["excel-vba", "Excel", "Google Sheets"] },
  { id: "airtable", name: { es: "Airtable", en: "Airtable" }, words: "airtable", uses: ["Airtable"] },

  // ---- programar
  { id: "coding", name: { es: "Programar", en: "Programming" }, words: "programming, programacion, programar, coding", works: ["quant-vol-stack", "motionforge", "job-hunt-copilot", "github-profile"], unless: ["python", "typescript", "react", "web-apps", "ai-coding", "java", "cpp", "dotnet", "go-rust", "c"] },
  { id: "react", name: { es: "React y Next.js", en: "React and Next.js" }, words: "react, react.js, reactjs, next.js, nextjs, front-end, frontend, tailwind*", works: ["motionforge", "portfolio"], uses: ["nextjs", "React Three Fiber"] },
  { id: "typescript", name: { es: "TypeScript y JavaScript", en: "TypeScript and JavaScript" }, words: "typescript, javascript, node.js, nodejs", exact: "JS, TS", uses: ["TypeScript", "Node.js"] },
  { id: "svelte", name: { es: "Svelte y Astro", en: "Svelte and Astro" }, words: "svelte*, astro", uses: ["Svelte", "Astro"] },
  {
    id: "web-apps",
    name: { es: "Herramientas web completas", en: "Full web tools" },
    words: "full-stack, fullstack, web app*, aplicacion* web, web develop*, desarrollo web, desarrollador* web, software develop*, software engineer*, desarrollo de software, ingenier* de software, internal tool*, herramienta* interna*, backend, back-end",
    works: ["weekly-report", "launch-readiness", "revenue-dashboard", "motionforge"],
  },
  { id: "testing", name: { es: "Pruebas automáticas", en: "Automated testing" }, words: "unit test*, automated test*, test automation, pytest, playwright, cypress, vitest, quality assurance, qa engineer*, tests automaticos, pruebas automatizadas, pruebas automaticas, test* unitario*, tdd", exact: "QA", works: ["portfolio", "quant-vol-stack"], uses: ["pytest", "Playwright"] },
  {
    id: "git",
    name: { es: "Git, GitHub e integración continua", en: "Git, GitHub and CI" },
    words: "git, github, gitlab, version control, control de versiones, ci/cd, cicd, github actions, continuous integration, integracion continua, continuous deploy*, despliegue continuo, pull request*, code review*, open source, open-source, codigo abierto",
    works: ["motionforge", "quant-vol-stack", "job-hunt-copilot", "github-profile", "oleacarb"],
  },
  { id: "deploy", name: { es: "Vercel", en: "Vercel" }, words: "vercel, netlify, serverless", uses: ["Vercel"] },
  {
    id: "3d",
    name: { es: "3D y animación", en: "3D and motion" },
    words: "three.js, threejs, webgl*, webgpu, shader*, glsl, blender, 3d, gsap, framer motion, motion design*, motion graphic*, animation*, animacion*, creative develop*, creative cod*, remotion, video edit*, edicion de video, video production, produccion de video",
    works: ["motionforge", "portfolio", "oleacarb", "github-profile"],
    uses: ["three.js", "GSAP", "Blender"],
  },
  { id: "voice", name: { es: "Voz sintética y subtítulos", en: "Synthetic voice and subtitles" }, words: "text-to-speech, speech-to-text, tts, voice ai, sintesis de voz, voz sintetica, whisper", works: ["motionforge"] },
  {
    id: "ux",
    name: { es: "Interfaces y accesibilidad", en: "Interfaces and accessibility" },
    words: "ui design*, ux design*, user experience, experiencia de usuario, user interface*, interfaz de usuario, interfaces de usuario, ux/ui, ui/ux, diseno web, web design*, accessibility, accesibilidad, wcag, design system*, sistema* de diseno",
    exact: "UX, UI",
    works: ["portfolio", "motionforge", "oleacarb", "handover-demo"],
  },

  // ---- producto, operaciones y negocio
  {
    id: "product",
    name: { es: "Producto y requisitos", en: "Product and requirements" },
    words: "product manage*, product manager*, product owner*, gestion de producto, product ops, product operation*, operaciones de producto, product build*, product engineer*, product develop*, desarrollo de producto, forward deployed, roadmap*, gather* requirements, business requirements, requisitos de negocio, requisitos funcionales, toma de requisitos, escribir los requisitos, escribir requisitos, escribiras requisitos, escribiras los requisitos, definir requisitos, write requirements, writing requirements, define requirements, requirements gathering, user stor*, historias de usuario, product discovery, user research, prototyp*, prototip*, mvp*",
    jobs: ["prophero"],
    works: ["weekly-report", "launch-readiness", "handover-demo"],
  },
  {
    id: "operations",
    name: { es: "Operaciones", en: "Operations" },
    words: "operations, operaciones, operational*, operativo*, operativa*, process improvement*, mejora de procesos, mejora continua, continuous improvement, process optimi*, optimizacion de procesos, process map*, mapeo de procesos, back office, backoffice, bizops, revops",
    jobs: ["grupo-lalala", "classy-night-society", "prophero"],
    works: ["payout-system", "launch-readiness"],
  },
  {
    id: "projects",
    name: { es: "Coordinar proyectos", en: "Coordinating projects" },
    words: "project manage*, gestion de proyecto*, project coordinat*, coordinacion de proyecto*, coordinar proyecto*, program manage*, project plan*, planificacion de proyecto*, pmo, cross-functional, multidisciplinar*, interdisciplin*, stakeholder*",
    jobs: ["grupo-lalala"],
    works: ["oleacarb", "launch-readiness"],
    volunteering: ["dana"],
  },
  {
    id: "lead",
    name: { es: "Dirigir un equipo", en: "Leading a team" },
    words: "leadership, liderazgo, lidera*, led a team, led teams, team lead*, lead a team, leading teams, leading a team, gestion de equipo*, gestionar equipo*, dirigir equipo*, dirigido equipo*, dirigido un equipo, people management, team management",
    works: ["oleacarb"],
    volunteering: ["dana"],
  },
  {
    id: "sales",
    name: { es: "Ventas y desarrollo de negocio", en: "Sales and business development" },
    words: "sales, ventas, comercial, comerciales, business develop*, desarrollo de negocio, account executive*, account manage*, key account*, captacion de clientes, prospecting, prospeccion, lead generation, generacion de leads, cold call*, cold email*, outbound, outreach, partnership*, alianzas, patrocin*, sponsorship*, negotiat*, negociar, negociacion*, client-facing, customer-facing, trato con clientes, b2b",
    jobs: ["grupo-lalala", "induforum"],
  },
  {
    id: "present",
    name: { es: "Presentar a quien decide", en: "Presenting to decision makers" },
    words: "powerpoint, google slides, presentations, presentaciones, presentation skills, habilidades de presentacion, pitch deck*, storytelling, executive communication, comunicacion ejecutiva",
    jobs: ["prophero"],
    works: ["leadership-brief", "oleacarb"],
  },
  { id: "crm", name: { es: "Seguimiento de contactos", en: "Contact pipelines" }, words: "crm*, sales pipeline*, pipeline comercial, embudo*, funnel*", works: ["partner-pipeline"] },
  { id: "events", name: { es: "Eventos", en: "Events" }, words: "event manage*, event plan*, event production, event coordinat*, live events, organizacion de eventos, gestion de eventos, produccion de eventos, eventos corporativos, trade show*, hospitality, ocio nocturno, nightlife", jobs: ["grupo-lalala", "classy-night-society", "induforum"] },
  {
    id: "business",
    name: { es: "Análisis de negocio", en: "Business analysis" },
    words: "strategy, estrategia*, business analy*, analista de negocio, analisis de negocio, business case*, caso* de negocio, market research, estudio* de mercado, due diligence",
    jobs: ["prophero"],
    works: ["oleacarb", "contract-revenue", "leadership-brief"],
  },
  {
    id: "finance",
    name: { es: "Ingresos, costes e inversión", en: "Revenue, cost and investment" },
    words: "financial model*, modelo* financiero*, modelizacion financiera, modelado financiero, financial analy*, analisis financiero, business plan*, plan de negocio, profit and loss, cuenta de resultados, unit economics, cash flow*, flujo* de caja, presupuestos, budgeting, cost analysis, analisis de costes, pricing, margenes, invoic*, facturacion, revenue*, ingresos, investment analy*, analisis de inversion*",
    exact: "P&L, ROI, IRR, TIR, NPV, VAN, CAPEX, OPEX, EBITDA",
    works: ["oleacarb", "contract-revenue", "revenue-dashboard", "machined-part"],
  },
  { id: "proptech", name: { es: "Sector inmobiliario", en: "Real estate" }, words: "real estate, inmobiliari*, proptech*, property management", jobs: ["prophero"] },

  // ---- ingeniería
  {
    id: "process",
    name: { es: "Procesos industriales y fabricación", en: "Industrial processes and manufacturing" },
    words: "process engineer*, ingenier* de proceso*, manufactur*, fabricacion, produccion industrial, industrial production, production engineer*, ingenier* de produccion, planta* industrial*, planta de produccion, plant design, diseno de planta*, chemical process*, procesos industriales, mecanizado, machining, cnc, tolerancias, balances de materia, balances de energia, balance* de materia y energia, mass balance*, energy balance*, material balance*, process flow diagram*, diagrama* de proceso",
    works: ["oleacarb", "machined-part"],
  },
  { id: "cad", name: { es: "CAD y planos", en: "CAD and drawings" }, words: "cad, technical drawing*, planos, dibujo tecnico", uses: ["CAD"] },
  {
    id: "simulation",
    name: { es: "Simulación y modelos", en: "Simulation and modelling" },
    words: "simulation*, simulacion*, simulador*, monte carlo, montecarlo, operations research, investigacion operativa, mathematical model*, modelo* matematico*, optimization, optimisation, optimizacion, digital twin*, gemelo* digital*, modelling, modeling",
    works: ["oleacarb", "quant-vol-stack"],
  },
  {
    id: "energy",
    name: { es: "Energía y sostenibilidad", en: "Energy and sustainability" },
    words: "energy efficien*, eficiencia energetica, energy sector, sector energetico, energy transition, transicion energetica, energy market*, renewable*, renovable*, sustainab*, sostenib*, hvac, climatizacion, data cent*, centro* de datos, batter*, bateria*, biomas*, economia circular, circular economy",
    works: ["oleacarb"],
    also: { es: "Y mi Trabajo de Fin de Grado va de refrigerar centros de datos", en: "And my final-year project is about cooling data centres" },
  },
  { id: "control", name: { es: "Control y sistemas dinámicos", en: "Control and dynamic systems" }, words: "control engineer*, ingenieria de control, control system*, sistemas de control, control theory, teoria de control, dynamic system*, system dynamics, sistemas dinamicos", studies: ["upm"] },
  { id: "matlab", name: { es: "MATLAB", en: "MATLAB" }, words: "matlab, simulink", studies: ["upm"] },
  { id: "c", name: { es: "C", en: "C" }, words: "lenguaje c, c language, c programming, programming in c, programacion en c, ansi c, embedded c", studies: ["upm"] },
  { id: "logistics", name: { es: "Logística", en: "Logistics" }, words: "supply chain*, cadena de suministro, logistica*, logistics, inventory manage*, gestion de inventario*, warehous*", volunteering: ["dana"] },

  // ---- lo que no aparece en esta web, para que salga como ausente
  { id: "java", name: { es: "Java", en: "Java" }, words: "java, spring boot, j2ee" },
  { id: "dotnet", name: { es: "C# y .NET", en: "C# and .NET" }, words: "c#, .net, asp.net, dotnet" },
  { id: "cpp", name: { es: "C++", en: "C++" }, words: "c++" },
  { id: "go-rust", name: { es: "Go y Rust", en: "Go and Rust" }, words: "golang, rust" },
  { id: "php", name: { es: "PHP y WordPress", en: "PHP and WordPress" }, words: "php, laravel, symfony, wordpress, drupal" },
  { id: "ruby", name: { es: "Ruby", en: "Ruby" }, words: "ruby, ruby on rails" },
  { id: "mobile", name: { es: "Apps móviles", en: "Mobile apps" }, words: "android, ios, swift, kotlin, flutter, react native, mobile app*, apps moviles, aplicaciones moviles" },
  { id: "angular-vue", name: { es: "Angular y Vue", en: "Angular and Vue" }, words: "angular*, vue, vue.js, vuejs, nuxt*" },
  { id: "django", name: { es: "Django, Flask y FastAPI", en: "Django, Flask and FastAPI" }, words: "django, flask, fastapi" },
  { id: "distributed", name: { es: "Sistemas distribuidos", en: "Distributed systems" }, words: "distributed systems, sistemas distribuidos, microservice*, microservicio*, system design" },
  { id: "nosql", name: { es: "MongoDB, Redis y NoSQL", en: "MongoDB, Redis and NoSQL" }, words: "nosql, no-sql, mongodb, redis, dynamodb, cassandra, elasticsearch" },
  { id: "linux", name: { es: "Linux y Bash", en: "Linux and Bash" }, words: "linux, unix, bash, shell script*" },
  { id: "docker", name: { es: "Docker y Kubernetes", en: "Docker and Kubernetes" }, words: "docker, kubernetes, k8s, terraform, ansible, helm" },
  { id: "cloud", name: { es: "AWS, Azure o Google Cloud", en: "AWS, Azure or Google Cloud" }, words: "aws, amazon web services, azure, gcp, google cloud*" },
  { id: "big-data", name: { es: "Spark, dbt, Snowflake y similares", en: "Spark, dbt, Snowflake and the like" }, words: "apache spark, pyspark, hadoop, kafka, airflow, dbt, snowflake, databricks, bigquery, redshift, data warehouse*, data lake*, data engineer*", exact: "Spark" },
  { id: "pytorch", name: { es: "PyTorch", en: "PyTorch" }, words: "pytorch, jax" },
  { id: "langchain", name: { es: "LangChain y similares", en: "LangChain and the like" }, words: "langchain, langgraph, llamaindex, crewai" },
  { id: "rag", name: { es: "RAG y bases vectoriales", en: "RAG and vector databases" }, words: "retrieval-augmented*, retrieval augmented*, vector database*, vector store*, base* de datos vectorial*, embeddings, pinecone, pgvector", exact: "RAG" },
  { id: "mlops", name: { es: "MLOps", en: "MLOps" }, words: "mlops, sagemaker, vertex ai, fine-tun*, finetun*" },
  { id: "r", name: { es: "R", en: "R" }, words: "rstudio, lenguaje r", exact: "R" },
  { id: "sas", name: { es: "SAS, Stata o SPSS", en: "SAS, Stata or SPSS" }, words: "stata, spss", exact: "SAS" },
  { id: "bi-tools", name: { es: "Power BI, Tableau o Looker", en: "Power BI, Tableau or Looker" }, words: "power bi, powerbi, tableau, looker, qlik*, metabase" },
  {
    id: "deals",
    name: { es: "Banca de inversión y valoración de empresas", en: "Investment banking and company valuation" },
    words: "investment banking, banca de inversion, m&a, mergers and acquisitions, fusiones y adquisiciones, private equity, capital riesgo, venture capital, corporate finance, finanzas corporativas, transaction services, valuation*, valoracion de empresas, dcf, lbo, comparable compan*, pitch book*, pitchbook*",
  },
  { id: "consulting", name: { es: "Experiencia en consultoría", en: "Consulting experience" }, words: "experience in consulting, consulting experience, experiencia en consultoria, experiencia previa en consultoria, management consulting experience, experience in management consulting, experiencia en big four, big four experience" },
  { id: "bloomberg", name: { es: "Bloomberg y FactSet", en: "Bloomberg and FactSet" }, words: "bloomberg, factset, refinitiv, capital iq" },
  { id: "erp", name: { es: "SAP y otros ERP", en: "SAP and other ERPs" }, words: "erp, erps, oracle, netsuite, dynamics 365, odoo", exact: "SAP" },
  { id: "salesforce", name: { es: "Salesforce o HubSpot", en: "Salesforce or HubSpot" }, words: "salesforce, hubspot, pipedrive, zoho" },
  { id: "pm-tools", name: { es: "Jira, Notion o Asana", en: "Jira, Notion or Asana" }, words: "jira, confluence, asana, trello, monday.com, clickup", exact: "Notion" },
  { id: "agile", name: { es: "Scrum y metodologías ágiles", en: "Scrum and agile methods" }, words: "agile, scrum*, kanban, metodologia* agil*, metodologias agiles, entornos agiles" },
  { id: "figma", name: { es: "Figma", en: "Figma" }, words: "figma, adobe xd" },
  { id: "engines", name: { es: "Unity, Unreal o TouchDesigner", en: "Unity, Unreal or TouchDesigner" }, words: "unity3d, unreal engine, unreal, touchdesigner, godot", exact: "Unity" },
  { id: "image-ai", name: { es: "Generar imagen y vídeo con IA", en: "Image and video generation with AI" }, words: "midjourney, stable diffusion, comfyui, dall-e, runway ml, image generation, video generation, generacion de imagen*, generacion de video*" },
  { id: "adobe", name: { es: "Adobe Creative Suite", en: "Adobe Creative Suite" }, words: "photoshop, indesign, after effects, adobe premiere, premiere pro, adobe creative*, cinema 4d, adobe illustrator" },
  { id: "marketing", name: { es: "Marketing digital", en: "Digital marketing" }, words: "marketing digital, digital marketing, performance marketing, growth marketing, email marketing, content marketing, google ads, meta ads, paid media, social media, redes sociales, community manager, copywriting, seo", exact: "SEM" },
  { id: "accounting", name: { es: "Contabilidad y auditoría", en: "Accounting and audit" }, words: "accounting, contabilidad, auditoria*, auditor*, ifrs, gaap" },
  { id: "support", name: { es: "Atención al cliente", en: "Customer support" }, words: "customer support, customer success, customer service, atencion al cliente, soporte tecnico, technical support, help desk, helpdesk" },
  { id: "security", name: { es: "Ciberseguridad", en: "Cybersecurity" }, words: "cybersecurity, cyber security, ciberseguridad, pentest*, penetration test*" },
  { id: "web3", name: { es: "Blockchain", en: "Blockchain" }, words: "blockchain, solidity, smart contract*, web3, defi" },
  { id: "embedded", name: { es: "Sistemas embebidos y PLC", en: "Embedded systems and PLCs" }, words: "embedded system*, sistemas embebidos, firmware, fpga, plc, plcs, scada, arduino" },
  { id: "cad-tools", name: { es: "SolidWorks, CATIA o AutoCAD", en: "SolidWorks, CATIA or AutoCAD" }, words: "solidworks, catia, autocad, solid edge, siemens nx, ansys, revit" },
  { id: "process-sim", name: { es: "Aspen y simuladores de proceso", en: "Aspen and process simulators" }, words: "aspen plus, aspen hysys, hysys, aspentech, chemcad" },
  { id: "lean", name: { es: "Lean y Six Sigma", en: "Lean and Six Sigma" }, words: "lean manufacturing, lean management, lean six sigma, six sigma, kaizen" },
];

/** Idiomas: con lo que dice el perfil. Los que no están allí salen como ausentes. */
export const tongues: { id: string; name: L; words: string }[] = [
  { id: "es", name: { es: "Español", en: "Spanish" }, words: "spanish, espanol, castellano" },
  { id: "en", name: { es: "Inglés", en: "English" }, words: "english, ingles" },
  { id: "fr", name: { es: "Francés", en: "French" }, words: "french, frances" },
  { id: "pt", name: { es: "Portugués", en: "Portuguese" }, words: "portuguese, portugues" },
  { id: "de", name: { es: "Alemán", en: "German" }, words: "german, aleman" },
  { id: "it", name: { es: "Italiano", en: "Italian" }, words: "italian, italiano" },
  { id: "nl", name: { es: "Neerlandés", en: "Dutch" }, words: "dutch, neerlandes, holandes" },
  { id: "ca", name: { es: "Catalán", en: "Catalan" }, words: "catalan" },
  { id: "zh", name: { es: "Chino", en: "Chinese" }, words: "chinese, mandarin, chino" },
];

/** Datos que no son un sí o un no: se ponen al lado de lo que pide la oferta y decide quien lee. */
export const facts = {
  degree: "grado en, grado universitario, titulacion*, titulado*, licenciad*, bachelor*, bsc, b.sc, msc, master's*, masters, master en, master in, master universitario, mba, phd, degree, stem, estudiante* de, final-year student*, penultimate year, ultimo curso, penultimo curso, ultimos anos de carrera, ingenieria industrial, industrial engineering, computer science, informatica, matematicas, mathematics, fisica, physics, economics, economia, business administration, administracion y direccion de empresas",
  deal: "full-time, tiempo completo, jornada completa, part-time, media jornada, jornada parcial, contrato indefinido, indefinido, permanent contract, permanent position, internship*, intern, interns, practicas, beca, becario*, trainee, working student, graduate program*, madrid, barcelona, london, londres, paris, new york, nueva york, remoto, remota, remote, hibrido, hibrida, hybrid, presencial, on-site, onsite, in-office, relocation, incorporacion inmediata, immediate start",
};

/** Lo que una web no puede demostrar. */
export const soft =
  "problem-solving, resolucion de problemas, team player*, teamwork, trabajo en equipo, trabajar en equipo, communication skills, comunicacion, comunicador*, communicator*, proactiv*, self-starter*, sense of ownership, iniciativa, autonomia, curiosidad, curiosity, curious, attention to detail, atencion al detalle, organizad*, fast learner*, quick learner*, ganas de aprender, eager to learn, willingness to learn, resilien*, adaptab*, entrepreneurial, emprendedor*, creatividad, creativity, empatia, empathy";

/** Frases que parecen un requisito y no lo son: se tapan antes de leer. «…» es cualquier cosa hasta el final de la frase. */
export const noise =
  "reporting to…, reports to…, report to…, reportando a…, reportar a…, reportaras a…, excel at, excel in, proteccion de datos, data protection, base de datos de candidatos, go-to-market, r&d, r & d, r+d, visa sponsorship, high degree of, a degree of, sistema operativo, sistemas operativos, operating system*, equal opportunit*, igualdad de oportunidades, leadership team*, senior leadership, equipo* directivo*, transport* plus, plus de transporte, french market, german market, italian market, italian food";

/** Títulos de una oferta: de aquí hasta el siguiente se pide. */
export const need =
  "requisito*, requirement*, required, minimum, basic, que buscamos, a quien buscamos, buscamos, what we're looking for, what we are looking for, who you are, about you, sobre ti, tu perfil, perfil, perfil buscado, del puesto, para el puesto, your profile, qualification*, key skills, required skills, technical skills, must have*, must-have*, imprescindible*, que haras, que vas a hacer, tu dia a dia, what you'll do, what you will do, responsibilities, responsabilidades, funciones, tus funciones, tareas, tus tareas, the role, the job, the position, el puesto, el rol, descripcion*, job description, role description, position description, role overview, your role, your mission, tu rol, tu mision, tasks, your tasks, key tasks, candidate profile, perfil del candidato, skills, que esperamos de ti, que pedimos, que necesitas, que necesitamos, what you need, what you'll need, what you bring, que aportas, conocimientos, formacion y experiencia, formacion academica, experiencia, experience";

/** De aquí hasta el siguiente, no: es la presentación de la empresa o lo que ofrece. */
export const skip =
  "sobre nosotros, quienes somos, sobre la empresa, sobre la compania, descripcion de la empresa, about us, about the company, company description, who we are, our story, our mission, nuestra mision, nuestra historia, que ofrecemos, que te ofrecemos, te ofrecemos, ofrecemos, lo que ofrecemos, se ofrece, que te llevas, que ganas, que te damos, condiciones, beneficios, benefits, what we offer, what you'll get, what you get, perks, why join*, why work with us, what's in it for you, por que unirte, por que nosotros, por que elegirnos, por que trabajar con nosotros, proceso de seleccion, hiring process, interview process, recruitment process, application process, como aplicar, how to apply, equal opportunity, privacidad, privacy";

/** Y de aquí hasta el siguiente, o en la misma frase, se valora pero no hace falta. */
export const plus =
  "nice to have*, nice-to-have*, bonus, bonus points, extra points, preferred, preferable, preferably, a plus, big plus, huge plus, strong plus, plus:, plus if, un plus, an advantage, advantageous, an asset, desirable, optional, valorable*, valorara*, se valora*, valoramos, valoraremos, deseable*, ideally, idealmente, no imprescindible, no excluyente, opcional*, preferible*, preferiblemente, puntos extra, suma puntos, sumaras puntos, y si ademas, si ademas, would be great";

/** Y si la frase dice esto, lo que nombra no se pide. */
export const waived = "no … required, no … needed, no … necessary, no es necesari*, no necesitas, no hace falta, no se requiere, no se necesita, not required, not necessary, not needed, no need for, you don't need, don't need to, sin experiencia previa en";

/** Ofertas inventadas para probarla. Piden también cosas que no están aquí: así se ve qué hace con ellas. */
export const samples: { id: string; name: L; text: L }[] = [
  {
    id: "producto",
    name: { es: "Producto", en: "Product" },
    text: {
      es: `Product Operations, prácticas

Buscamos a alguien que convierta procesos manuales en herramientas que el equipo use de verdad.

Qué harás
- Hablar con los equipos y escribir los requisitos de cada herramienta
- Automatizar flujos de trabajo con Airtable, Slack y APIs
- Montar cuadros de mando con los KPI de operaciones

Qué pedimos
- Excel avanzado y SQL
- Experiencia con IA generativa
- Gestión de stakeholders
- Inglés alto

Valorable
- Salesforce o HubSpot
- Power BI

Qué ofrecemos
- Contrato de prácticas en Madrid, formato híbrido
- Clases de inglés y presupuesto de formación`,
      en: `Product Operations Intern

We are looking for someone who turns manual processes into tools the team actually uses.

What you'll do
- Talk to the teams and write requirements for each tool
- Automate workflows with Airtable, Slack and APIs
- Build dashboards with the KPIs of the operations team

What we're looking for
- Advanced Excel and SQL
- Experience with generative AI
- Stakeholder management
- Fluent English

Nice to have
- Salesforce or HubSpot
- Power BI

What we offer
- Paid internship in Madrid, hybrid
- English classes and a training budget`,
    },
  },
  {
    id: "ia",
    name: { es: "IA", en: "AI" },
    text: {
      es: `Applied AI Engineer, becario

Funciones
- Construir agentes de IA que ahorren trabajo a equipos internos
- Integraciones con APIs y bases de datos
- Pruebas automáticas antes de cada entrega

Requisitos
- Python y TypeScript
- Experiencia con LLMs y prompt engineering
- Conocimientos de machine learning
- Git y trabajo en equipo

Se valora
- RAG y bases de datos vectoriales
- Docker y AWS
- PyTorch`,
      en: `Applied AI Engineer, intern

What you'll do
- Build AI agents that save internal teams work
- Integrations with APIs and databases
- Automated tests before every release

Requirements
- Python and TypeScript
- Experience with LLMs and prompt engineering
- Knowledge of machine learning
- Git and teamwork

Nice to have
- RAG and vector databases
- Docker and AWS
- PyTorch`,
    },
  },
  {
    id: "datos",
    name: { es: "Datos", en: "Data" },
    text: {
      es: `Analista de datos, prácticas de verano

Requisitos
- Estudiante de ingeniería, matemáticas o física
- Estadística y series temporales
- Python con pandas, y SQL
- Excel
- Interés por los mercados financieros

Valorable
- R o SAS
- Tableau
- Spark
- Francés`,
      en: `Data analyst, summer internship

Requirements
- Student in engineering, mathematics or physics
- Statistics and time series
- Python with pandas, and SQL
- Excel
- Interest in financial markets

Nice to have
- R or SAS
- Tableau
- Spark
- French`,
    },
  },
  {
    id: "ingenieria",
    name: { es: "Ingeniería", en: "Engineering" },
    text: {
      es: `Ingeniería de procesos, prácticas

Planta de producción de materiales para baterías.

Funciones
- Simulación de procesos y balances
- Análisis de costes de fabricación
- Planos en CAD y seguimiento de KPI

Requisitos
- Grado en Ingeniería Industrial o Química
- Excel y MATLAB
- Inglés

Valorable
- SolidWorks o AutoCAD
- Lean manufacturing y Six Sigma
- SAP
- Alemán`,
      en: `Process engineering, internship

A production plant for battery materials.

What you'll do
- Process simulation and balances
- Cost analysis in manufacturing
- CAD drawings and KPI tracking

Requirements
- Degree in Industrial or Chemical Engineering
- Excel and MATLAB
- English

Nice to have
- SolidWorks or AutoCAD
- Lean manufacturing and Six Sigma
- SAP
- German`,
    },
  },
];
