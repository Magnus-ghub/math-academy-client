// Landing'dagi "Bepul sinab ko'ring" mini-testi uchun vaqtinchalik statik savollar.
// TODO: backend'da getSampleQuestions(limit: 3) paydo bo'lgach, shu yerdan emas,
// admin "namuna" deb belgilagan savollardan olinadi.
export interface SampleQuestion {
  id: string;
  topic: string;
  questionText: string; // MathText formati: $...$ ichida LaTeX
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    id: "s1",
    topic: "Ildizlar",
    questionText: "Ifodani soddalashtiring: $\\sqrt{50} - \\sqrt{18}$",
    options: ["$\\sqrt{2}$", "$2\\sqrt{2}$", "$4\\sqrt{2}$", "$8\\sqrt{2}$"],
    correctIndex: 1,
    explanation: "$\\sqrt{50} = 5\\sqrt{2}$, $\\sqrt{18} = 3\\sqrt{2}$, demak $5\\sqrt{2} - 3\\sqrt{2} = 2\\sqrt{2}$.",
  },
  {
    id: "s2",
    topic: "Ko'rsatkichli tenglama",
    questionText: "Tenglamani yeching: $2^{x+1} = 32$",
    options: ["$3$", "$4$", "$5$", "$16$"],
    correctIndex: 1,
    explanation: "$32 = 2^{5}$, demak $x + 1 = 5$, ya'ni $x = 4$.",
  },
  {
    id: "s3",
    topic: "Kvadrat tenglama",
    questionText: "$x^2 - 5x + 6 = 0$ tenglama ildizlarining yig'indisini toping.",
    options: ["$-6$", "$-5$", "$5$", "$6$"],
    correctIndex: 2,
    explanation: "Viyet teoremasiga ko'ra $x_1 + x_2 = 5$ (ildizlar: $2$ va $3$).",
  },
];
