export interface Act {
  actNumber: "ACT I" | "ACT II" | "ACT III";
  actTitle: string;
  role: string;
  period: string;
  bullets: string[];
  takeaway: string;
}

// TODO: Ansul: Replace placeholder work history with exact dates, titles, and firm details

export const experienceActs: Act[] = [
  {
    actNumber: "ACT I",
    actTitle: "The Setup",
    role: "Pre-KSU Foundations & Narrative Discovery",
    period: "2021 - 2023",
    bullets: [
      "Started tracking opening weekend numbers against script page counts, mostly to argue with people online, and could not stop doing either one.",
      "Built initial script analysis framework studying dialogue pacing and character arcs in independent cinema.",
      "Committed to pursuing Finance at Kennesaw State University to master financial statement analysis and corporate valuation."
    ],
    takeaway: "Numbers without narrative lack direction. Stories without financial discipline lack feasibility."
  },
  {
    actNumber: "ACT II",
    actTitle: "The Rising Action",
    role: "Finance Sophomore & Media Analyst (KSU)",
    period: "2023 - Present",
    bullets: [
      "Two semesters into the Finance core. The valuation coursework is the reason the DCF model in Reel 02 exists at all.",
      "Building multi-stage DCF models for media companies, where the terminal value assumption is doing almost all of the work and everyone pretends otherwise.",
      "Executing rigorous self-directed curriculum in screenwriting, scene structure, and film production budgeting."
    ],
    takeaway: "Building technical finance skills by day while refining story craft by night."
  },
  {
    actNumber: "ACT III",
    actTitle: "The Pursuit",
    role: "Entertainment Finance & Production Target",
    period: "Upcoming / 2025+",
    bullets: [
      "Aiming at production accounting internships for summer, because that is the one where nobody minds that I have not made a film yet.",
      "Cold emailing people in Atlanta, since the tax credit means the work is forty minutes from campus.",
      "Finishing a feature treatment and a slate economics case study, so there is something to hand over when someone asks what I actually do."
    ],
    takeaway: "The goal is a job where reading a budget and reading a script are the same skill. That job exists. I have not gotten one yet."
  }
];
