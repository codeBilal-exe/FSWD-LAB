import { ValueTransformer } from 'typeorm';

// PostgreSQL returns NUMERIC columns as strings; the API exposes them as numbers.
export const numericTransformer: ValueTransformer = {
  to: (value?: number) => value,
  from: (value: string | null) => (value === null || value === undefined ? value : Number(value)),
};
