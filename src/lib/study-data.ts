export type Flashcard = {
  id: number;
  front: string;
  back: string;
};

export type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
};

export const flashcards: Flashcard[] = [
  { id: 1, front: "What is mitosis?", back: "Cell division producing two genetically identical daughter cells." },
  { id: 2, front: "Define osmosis", back: "Movement of water across a semipermeable membrane toward higher solute concentration." },
  { id: 3, front: "What does ATP stand for?", back: "Adenosine triphosphate — the cell's main energy currency." },
  { id: 4, front: "Function of ribosomes", back: "Assemble amino acids into proteins by translating mRNA." },
  { id: 5, front: "What is photosynthesis?", back: "Plants convert light, CO₂ and water into glucose and oxygen." },
  { id: 6, front: "Prokaryote vs eukaryote", back: "Prokaryotes lack a nucleus and membrane-bound organelles; eukaryotes have both." },
  { id: 7, front: "Role of the mitochondria", back: "Generate ATP through cellular respiration." },
  { id: 8, front: "What is diffusion?", back: "Net movement of particles from high to low concentration." },
  { id: 9, front: "Define enzyme", back: "A protein catalyst that lowers activation energy of a reaction." },
  { id: 10, front: "What is DNA replication?", back: "Semi-conservative copying of DNA so each new strand pairs with an original." },
];

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: "Which organelle produces most of the cell's ATP?",
    options: ["Nucleus", "Mitochondria", "Golgi apparatus", "Lysosome"],
    answerIndex: 1,
  },
  {
    id: 2,
    question: "Osmosis is the movement of which substance?",
    options: ["Oxygen", "Glucose", "Water", "Protein"],
    answerIndex: 2,
  },
  {
    id: 3,
    question: "Mitosis results in how many daughter cells?",
    options: ["One", "Two", "Four", "Eight"],
    answerIndex: 1,
  },
  {
    id: 4,
    question: "Ribosomes are primarily responsible for…",
    options: ["Protein synthesis", "Lipid storage", "DNA repair", "Waste removal"],
    answerIndex: 0,
  },
  {
    id: 5,
    question: "Photosynthesis releases which gas?",
    options: ["Nitrogen", "Carbon dioxide", "Methane", "Oxygen"],
    answerIndex: 3,
  },
  {
    id: 6,
    question: "Enzymes work by…",
    options: [
      "Raising activation energy",
      "Lowering activation energy",
      "Adding heat to reactions",
      "Consuming the substrate",
    ],
    answerIndex: 1,
  },
];
