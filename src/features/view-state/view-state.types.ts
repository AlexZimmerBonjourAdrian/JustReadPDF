export type ViewState = {
  schemaVersion: 1;
  pageNumber: number;
  faithfulSubmode: 'compact' | 'pdf' | 'book';
};

export const DEFAULT_VIEW_STATE: ViewState = {
  schemaVersion: 1,
  pageNumber: 1,
  faithfulSubmode: 'compact',
};
