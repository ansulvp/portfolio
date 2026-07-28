export interface Project {
  id: string;
  title: string;
  logline: string;
  year: string;
  tags: ("FILM" | "FINANCE" | "WRITING" | "SYSTEMS")[];
  description: string;
  processNotes: string;
  tools: string[];
  link?: string;
}

// TODO: Ansul: Replace placeholder projects with final case studies and media links

export const projects: Project[] = [
  {
    id: "sundance-breakdown",
    title: "Sundance Short Structure Analysis",
    logline: "Twelve Sundance shorts, one question: why do the best ones break the rules in the same three places?",
    year: "2025",
    tags: ["FILM", "WRITING"],
    description: "Timed every beat in twelve award winning shorts to see where the good ones stop obeying the fifteen minute shape. The pattern held often enough that I stopped calling it a coincidence.",
    processNotes: "Logged frame timestamps, cataloged dialogue density vs silent beats, and mapped narrative turning points across three distinct short categories.",
    tools: ["Screenwriting Software", "Notion", "DaVinci Resolve"],
    // TODO: Ansul: Add link to published research or Notion workspace
  },
  {
    id: "screenplay-draft",
    title: "Midnight Shift (Feature Spec)",
    logline: "A late night audit at a dying regional bank uncovers a paper trail that someone is willing to burn the building to hide.",
    year: "2025",
    tags: ["WRITING", "FILM"],
    description: "A feature length crime thriller script exploring corporate accounting loopholes through the lens of a weary night auditor. Built on authentic financial mechanics and tight 90 page tension.",
    processNotes: "Drafted outline across three acts, verified forensic accounting details with KSU faculty, and completed initial treatment.",
    tools: ["Final Draft", "Fountain", "Script Anatomy"],
    // TODO: Ansul: Add link to script sample PDF
  },
  {
    id: "personal-finance-engine",
    title: "Valuation & Portfolio Engine",
    logline: "Discounted cash flow model and portfolio allocation tracker tailored for tech and media sector long horizon positions.",
    year: "2024",
    tags: ["FINANCE", "SYSTEMS"],
    description: "A customized valuation framework combining multi stage DCF modeling, scenario analysis, and automated ticker tracking. Built to evaluate capital allocation efficiency in growth companies.",
    processNotes: "Integrated API feeds for market pricing, established sensitivity tables for WACC variations, and stress tested against historical sector downturns.",
    tools: ["Excel", "Python", "Financial Modeling"],
    // TODO: Ansul: Add GitHub repository link
  },
  {
    id: "linkedin-outreach-workflow",
    title: "Entertainment Industry Outreach Pipeline",
    logline: "Systematic networking protocol for connecting with film producers, development executives, and studio analysts.",
    year: "2024",
    tags: ["SYSTEMS", "FINANCE"],
    description: "Structured workflow for tracking cold outreach, informational interviews, and follow up cadence with entertainment finance professionals.",
    processNotes: "Designed response rate tracking, personalized message templates based on recent trade reporting, and cataloged industry contact hierarchies.",
    tools: ["Airtable", "LinkedIn", "Automation Tools"],
    // TODO: Ansul: Add case study link
  },
];
