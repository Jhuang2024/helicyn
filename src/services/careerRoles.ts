export interface CareerRole {
  key: string;
  title: string;
  desc: string;
  q1: string;
  q2: string;
}

interface CareerSector {
  key: string;
  title: string;
  desc: string;
  roles: CareerRole[];
}

/** Shared role catalog used by the careers board and application validation. */
export const CAREER_SECTORS: CareerSector[] = [
  {
    "key": "engineering",
    "title": "Software & infrastructure",
    "desc": "Build the software systems behind workload placement, operator tools and infrastructure integration.",
    "roles": [
      {
        "key": "software_engineer",
        "title": "Software Engineer",
        "desc": "Build core platform features, APIs and integrations.",
        "q1": "What is a software system you have built, and what did you own?",
        "q2": "How would you approach building a reliable workload placement service?"
      },
      {
        "key": "backend_engineer",
        "title": "Backend Engineer",
        "desc": "Develop APIs, data services, job orchestration and integration points.",
        "q1": "Describe a backend service or API you have implemented.",
        "q2": "How do you design services to handle failures and inconsistent inputs?"
      },
      {
        "key": "frontend_engineer",
        "title": "Frontend Engineer",
        "desc": "Develop the Control Plane, analytics interfaces and product experiences.",
        "q1": "Share a frontend project you have built or contributed to.",
        "q2": "How would you make complex infrastructure decisions understandable in a dashboard?"
      },
      {
        "key": "infrastructure_engineer",
        "title": "Infrastructure Engineer",
        "desc": "Work with heterogeneous compute, execution environments and scheduling tools.",
        "q1": "Describe your experience with Linux, servers, containers or job schedulers.",
        "q2": "How would you compare workloads across two different types of hardware?"
      },
      {
        "key": "devops_sre",
        "title": "DevOps / Site Reliability Engineer",
        "desc": "Improve build, deployment, observability and operational reliability.",
        "q1": "What deployment or reliability problem have you worked on?",
        "q2": "How would you monitor an infrastructure decision service before enabling live use?"
      },
      {
        "key": "qa_engineer",
        "title": "QA / Test Engineer",
        "desc": "Design tests for scheduling, APIs and operator-facing workflows.",
        "q1": "Describe a testing or debugging project you have worked on.",
        "q2": "How would you test a recommendation that must respect power and deadline limits?"
      }
    ]
  },
  {
    "key": "ml-data",
    "title": "Machine learning & data",
    "desc": "Develop predictive models, training pipelines and evidence for energy-aware workload decisions.",
    "roles": [
      {
        "key": "ml_engineer",
        "title": "Machine Learning Engineer",
        "desc": "Train, evaluate and deploy models for runtime, energy and power prediction.",
        "q1": "Describe a model you have trained or evaluated and the metrics you used.",
        "q2": "How would you test whether a model generalizes to unseen hardware or workload configurations?"
      },
      {
        "key": "data_engineer",
        "title": "Data Engineer",
        "desc": "Build data pipelines for workload profiles, infrastructure telemetry and evaluation datasets.",
        "q1": "Describe a data pipeline or dataset you have worked with.",
        "q2": "How would you handle inconsistent telemetry collected from different servers?"
      },
      {
        "key": "data_scientist",
        "title": "Data Scientist",
        "desc": "Analyze experiments, quantify uncertainty and compare optimization policies.",
        "q1": "Describe a data analysis project and its conclusions.",
        "q2": "How would you design a fair comparison between two placement policies?"
      },
      {
        "key": "applied_research_engineer",
        "title": "Applied Research Engineer",
        "desc": "Explore ML, operations research and resource allocation methods.",
        "q1": "What research or technical investigation have you contributed to?",
        "q2": "What hypothesis would you prioritize testing for energy-aware scheduling?"
      },
      {
        "key": "optimization_engineer",
        "title": "Simulation & Optimization Engineer",
        "desc": "Develop workload replays, scheduling algorithms and simulation models.",
        "q1": "Describe an optimization or simulation project you have worked on.",
        "q2": "How would you balance electricity cost, deadlines and resource constraints?"
      }
    ]
  },
  {
    "key": "energy-systems",
    "title": "Energy & data center systems",
    "desc": "Connect compute optimization with real facility constraints and measurement methods.",
    "roles": [
      {
        "key": "data_center_systems_engineer",
        "title": "Data Center Systems Engineer",
        "desc": "Help model facility infrastructure, compute capacity and operational constraints.",
        "q1": "Describe your exposure to data centers, computer systems or facility infrastructure.",
        "q2": "What signals would you collect to evaluate a workload placement recommendation?"
      },
      {
        "key": "power_energy_analyst",
        "title": "Power & Energy Analyst",
        "desc": "Analyze electricity consumption, power budgets and cost drivers.",
        "q1": "Describe relevant work or coursework in energy, power systems or quantitative analysis.",
        "q2": "How would you measure incremental electricity use for a repeatable job?"
      },
      {
        "key": "thermal_systems_engineer",
        "title": "Thermal Systems Engineer",
        "desc": "Investigate cooling, thermal headroom and equipment behavior.",
        "q1": "Describe a thermal engineering, physics or modeling project.",
        "q2": "How would you introduce cooling constraints into a workload scheduling model?"
      }
    ]
  },
  {
    "key": "product-design",
    "title": "Product & design",
    "desc": "Turn technical capabilities and operator feedback into usable products.",
    "roles": [
      {
        "key": "product_manager",
        "title": "Product Manager",
        "desc": "Define requirements, priorities and pilot workflows with the engineering team.",
        "q1": "Describe a product or project you helped define and deliver.",
        "q2": "How would you prioritize the first pilot features for a compute operator?"
      },
      {
        "key": "product_designer",
        "title": "Product Designer",
        "desc": "Design clear operator interfaces, decision workflows and data visualizations.",
        "q1": "Share a design project and explain your process.",
        "q2": "How would you present uncertainty alongside an infrastructure recommendation?"
      },
      {
        "key": "technical_writer",
        "title": "Technical Writer",
        "desc": "Create product documentation, technical explainers and integration guides.",
        "q1": "Share a technical or explanatory writing sample.",
        "q2": "How would you explain model limitations to a prospective customer?"
      }
    ]
  },
  {
    "key": "commercial",
    "title": "Business development & marketing",
    "desc": "Find potential customers, develop pilot relationships and communicate our product.",
    "roles": [
      {
        "key": "business_development",
        "title": "Business Development Associate",
        "desc": "Identify compute operators, qualify opportunities and scope customer evaluations.",
        "q1": "Describe relevant experience in customer discovery or business development.",
        "q2": "How would you identify a compute operator where our approach could add value?"
      },
      {
        "key": "partnerships",
        "title": "Partnerships Associate",
        "desc": "Develop relationships with research clusters, infrastructure providers and technology partners.",
        "q1": "Describe a relationship or collaboration you have helped build.",
        "q2": "What partnership would be valuable for validating our technology?"
      },
      {
        "key": "sales_development",
        "title": "Sales Development Representative",
        "desc": "Research prospects, conduct targeted outreach and arrange operator conversations.",
        "q1": "Describe a time you communicated a product or idea to a prospective customer.",
        "q2": "How would you approach outreach to an infrastructure operator?"
      },
      {
        "key": "growth_marketing",
        "title": "Growth Marketing Associate",
        "desc": "Develop targeted campaigns, positioning and audience research.",
        "q1": "Describe a campaign, channel or growth experiment you have worked on.",
        "q2": "What channel would you prioritize to reach compute infrastructure teams?"
      },
      {
        "key": "communications",
        "title": "Content & Communications Associate",
        "desc": "Create content, case studies and clear external updates.",
        "q1": "Share a writing, communications or content project.",
        "q2": "How would you explain Helicyn without overstating its current results?"
      },
      {
        "key": "market_research",
        "title": "Market Research Analyst",
        "desc": "Analyze infrastructure markets, competitive positioning and potential customers.",
        "q1": "Describe a market or competitive research project.",
        "q2": "How would you estimate which types of compute provider are most promising?"
      }
    ]
  },
  {
    "key": "operations-finance",
    "title": "Operations, strategy & finance",
    "desc": "Support execution, planning and the systems that keep the company moving.",
    "roles": [
      {
        "key": "operations",
        "title": "Operations Associate",
        "desc": "Coordinate projects, internal processes and partner follow-ups.",
        "q1": "Describe a project you helped organize or execute.",
        "q2": "How would you keep multiple concurrent engineering and customer tasks on track?"
      },
      {
        "key": "finance_analyst",
        "title": "Finance Analyst",
        "desc": "Support financial modeling, scenario planning, budgeting and pricing analysis.",
        "q1": "Describe a financial or quantitative model you have built.",
        "q2": "How would you evaluate the economics of a customer pilot?"
      },
      {
        "key": "strategy_analyst",
        "title": "Strategy Analyst",
        "desc": "Research commercial opportunities, evaluate priorities and support strategic planning.",
        "q1": "Describe a strategic analysis or research project.",
        "q2": "What evidence would you use to prioritize our next commercial milestone?"
      },
      {
        "key": "people_operations",
        "title": "People & Recruiting Associate",
        "desc": "Support candidate sourcing, interview coordination and team processes.",
        "q1": "Describe any recruiting, team-building or coordination experience.",
        "q2": "How would you source candidates for specialized technical and commercial roles?"
      }
    ]
  },
  {
    "key": "other",
    "title": "Other opportunities",
    "desc": "Interested in something that does not fit the listed roles? Tell us where you could contribute.",
    "roles": [
      {
        "key": "general_application",
        "title": "Open Application",
        "desc": "Propose a role, internship or area of contribution relevant to Helicyn.",
        "q1": "What role or type of work are you interested in, and what have you done in that area?",
        "q2": "How could you contribute to Helicyn's product, research or growth?"
      }
    ]
  }
];

export const CAREER_ROLE_KEYS = new Set(CAREER_SECTORS.flatMap(sector => sector.roles.map(role => role.key)));
