import type { StudentResult } from "@/types";

const MOCK: StudentResult = {
  regNo: "U2026MNG04821",
  name: "Ananya R Bhat",
  nameKn: "ಅನನ್ಯ ಆರ್ ಭಟ್",
  college: "Govt. PU College, Mangaluru",
  stream: "Science (PCMB)",
  subjects: [
    { name: "English", max: 100, marks: 92 },
    { name: "ಕನ್ನಡ", max: 100, marks: 96 },
    { name: "Physics", max: 100, marks: 89 },
    { name: "Chemistry", max: 100, marks: 94 },
    { name: "Mathematics", max: 100, marks: 97 },
    { name: "Biology", max: 100, marks: 93 },
  ],
};

export async function getResult(regNo: string): Promise<StudentResult | null> {
  if (process.env.RESULT_SOURCE !== "live") {
    return { ...MOCK, regNo };
  }
  // LIVE: replace with your authorized data source
  // e.g. query your own Postgres / the board's sanctioned API.
  throw new Error("Live result source not configured");
}
