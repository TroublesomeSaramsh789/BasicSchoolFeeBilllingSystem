export type LineItemType = 'add' | 'subtract' | 'discount';

export interface LineItemInput {
  title: string;
  type: LineItemType;
  amount: number;
  quantity?: number;
  sortOrder?: number;
}
