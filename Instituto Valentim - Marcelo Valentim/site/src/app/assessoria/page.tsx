import type { Metadata } from "next";
import { AssessoriaExperience } from "@/components/AssessoriaExperience";

export const metadata: Metadata = {
  title: "Assessoria e Mentoria Musical",
  description:
    "Escolha de instrumento (com teste de aptidão), mentoria para músicos destravarem o estudo e apoio escolar musical.",
};

export default function AssessoriaPage() {
  return <AssessoriaExperience />;
}
