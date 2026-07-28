export interface FilmEntry {
  title: string;
  year: number;
  director: string;
  rating: number;
  hotTake: string;
}

export interface InterestCard {
  id: string;
  title: string;
  description: string;
  rotationDeg: number;
}

// TODO: Ansul: Replace placeholder film log entries, interest cards, and statement with your latest watches and thoughts

export const filmLog: FilmEntry[] = [
  {
    title: "Whiplash",
    year: 2014,
    director: "Damien Chazelle",
    rating: 5,
    hotTake: "Pacing is so tight it functions like an action film disguised as a music drama. Masterclass in editing momentum."
  },
  {
    title: "Margin Call",
    year: 2011,
    director: "J.C. Chandor",
    rating: 4.5,
    hotTake: "The best finance movie because it focuses on panic, human self-preservation, and late-night spreadsheets rather than excess."
  },
  {
    title: "The Social Network",
    year: 2010,
    director: "David Fincher",
    rating: 5,
    hotTake: "Sorkin script + Fincher precision = non-stop narrative propulsion where deposition rooms feel like battlegrounds."
  },
  {
    title: "Drive My Car",
    year: 2021,
    director: "Ryusuke Hamaguchi",
    rating: 4.5,
    hotTake: "Three hours that feel like ninety minutes. Proves that quiet restraint and rehearsal scenes can carry massive emotional weight."
  },
  {
    title: "La La Land",
    year: 2016,
    director: "Damien Chazelle",
    rating: 4.5,
    hotTake: "Ending sequence is a masterpiece of alternative narrative structure. Romantic ambition meets hard reality."
  }
];

export const interestCards: InterestCard[] = [
  {
    id: "sundance-shorts",
    title: "Sundance Shorts",
    description: "Studying 15-minute narrative economy. Every frame must earn its place in the timeline.",
    rotationDeg: -2
  },
  {
    id: "screenwriting-craft",
    title: "Screenwriting Craft",
    description: "Building scene tension, subtext in dialogue, and clean three-act architecture.",
    rotationDeg: 1.5
  },
  {
    id: "narrative-design",
    title: "Narrative Design",
    description: "Structuring user flow and portfolio pacing like a director cutting a film trailer.",
    rotationDeg: -1
  },
  {
    id: "personal-finance",
    title: "Personal Finance & Valuation",
    description: "Long-horizon allocation models, multi-stage DCF, and capital efficiency.",
    rotationDeg: 2
  }
];

export const directorsStatement = {
  quote: "I study balance sheets at Kennesaw State and story structure everywhere else.",
  body: "Six or seven years out, I want to be the person in the room who can say both that a scene is two pages too long and that a slate does not clear its negative cost. Right now I am much better at the first one. Closing that distance is what the coursework, the models, and the script drafts are all for."
};
