export type CalculatorTab =
  | 'difference'
  | 'timeline'
  | 'add-subtract'
  | 'age'
  | 'business-days'
  | 'countdown'
  | 'date-info';

export interface SavedCalculation {
  id: string;
  tab: CalculatorTab;
  title: string;
  summary: string;
  timestamp: number;
  isFavorite?: boolean;
  payload: Record<string, unknown>;
}

export interface CountdownEvent {
  id: string;
  name: string;
  targetDate: string; // YYYY-MM-DD
  targetTime: string; // HH:MM
}
