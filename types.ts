export type Subject = {
  name: string;
  max: number;
  marks: number;
};

export type StudentResult = {
  regNo: string;
  name: string;
  nameKn?: string;
  college: string;
  stream: string;
  subjects: Subject[];
};

export type ChatMsg =
  | { id: string; from: "bot" | "me"; kind: "text"; html: string; hint?: string }
  | { id: string; from: "bot"; kind: "card"; result: StudentResult; mobileTail: string };

export type Step = "intro" | "reg" | "mobile" | "otp" | "fetching" | "done";
