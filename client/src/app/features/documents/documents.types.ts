export type EntityTypeId = number;

export type DocumentTemplate = {
  id: string;
  name: string;
  tags?: string[];

  is_available?: boolean;
  unavailable_reason?: string | null;

  updated_at?: string | null;
  updatedAt?: string | null;
};
