
export enum Subject {
  HTML = 'HTML',
  CSS = 'CSS',
  JAVASCRIPT = 'JavaScript'
}

export interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  code: string;
  subject: Subject;
  semester: number;
  author: string;
  timestamp: number;
  aiExplanation?: string;
}

export interface AnalysisResult {
  title: string;
  subject: Subject;
  explanation: string;
  suggestedOptimizations: string;
}
