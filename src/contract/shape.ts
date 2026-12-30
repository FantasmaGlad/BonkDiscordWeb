// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

export type Reader<T> = (value: unknown, field: string) => T;
type Read<R> = R extends Reader<infer T> ? T : never;
type Fields = Record<string, Reader<unknown>>;
type Shape<F extends Fields> = { [K in keyof F]: Read<F[K]> };

export type Answer<T> = { address: string; read: (value: unknown) => T };
export type Content<A> = A extends Answer<infer T> ? T : never;

const LONGEST = 60;

function described(found: unknown): string {
  if (found === undefined) return "nothing";
  const shown = JSON.stringify(found);
  return shown.length > LONGEST ? `${shown.slice(0, LONGEST)}...` : shown;
}

export class ContractError extends Error {
  constructor(field: string, expected: string, found: unknown) {
    super(`${field}: expected ${expected}, found ${described(found)}`);
    this.name = "ContractError";
  }
}

const isMap = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function where<T>(expected: string, holds: (value: unknown) => value is T): Reader<T> {
  return (value, field) => {
    if (!holds(value)) throw new ContractError(field, expected, value);
    return value;
  };
}

const matching = (expected: string, form: RegExp): Reader<string> =>
  where(expected, (value): value is string => typeof value === "string" && form.test(value));

export const text = where(
  "a text",
  (value): value is string => typeof value === "string" && value !== "",
);
export const flag = where("true or false", (value) => typeof value === "boolean");
export const whole = where(
  "a whole number",
  (value): value is number => Number.isSafeInteger(value) && Number(value) >= 0,
);
export const positive = where(
  "a positive whole number",
  (value): value is number => Number.isSafeInteger(value) && Number(value) > 0,
);
export const name = matching("letters, digits and hyphens", /^[A-Za-z0-9-]+$/);
export const words = matching("lower case words", /^[a-z0-9-]+( [a-z0-9-]+)*$/);
export const link = matching("a web address", /^https?:\/\/[^\s/]+/);
export const day = matching("a day, YYYY-MM-DD", /^\d{4}-\d{2}-\d{2}$/);
export const instant = matching(
  "a moment, YYYY-MM-DDThh:mm:ssZ",
  /^\d{4}-(0\d|1[0-2])-([0-2]\d|3[01])T([01]\d|2[0-3]):[0-5]\d:[0-5]\dZ$/,
);

export const exactly = <T extends number>(expected: T): Reader<T> =>
  where(String(expected), (value): value is T => value === expected);

export const among = <T extends string>(known: readonly T[]): Reader<T> =>
  where(`one of ${known.join(", ")}`, (value): value is T => known.includes(value as T));

export const nullable =
  <T>(read: Reader<T>): Reader<T | null> =>
  (value, field) =>
    value === null ? null : read(value, field);

export const optional =
  <T>(read: Reader<T>): Reader<T | undefined> =>
  (value, field) =>
    value === undefined ? undefined : read(value, field);

export const list =
  <T>(read: Reader<T>): Reader<T[]> =>
  (value, field) => {
    if (!Array.isArray(value)) throw new ContractError(field, "a list", value);
    return value.map((item, at) => read(item, `${field}[${at}]`));
  };

export const some =
  <T>(read: Reader<T>): Reader<T[]> =>
  (value, field) => {
    const items = list(read)(value, field);
    if (items.length === 0) throw new ContractError(field, "a list that is not empty", value);
    return items;
  };

export const pair =
  <A, B>(first: Reader<A>, second: Reader<B>): Reader<[A, B]> =>
  (value, field) => {
    if (!Array.isArray(value) || value.length !== 2) {
      throw new ContractError(field, "a pair", value);
    }
    return [first(value[0], `${field}[0]`), second(value[1], `${field}[1]`)];
  };

export const record =
  <T>(read: Reader<T>): Reader<Record<string, T>> =>
  (value, field) => {
    if (!isMap(value)) throw new ContractError(field, "an object", value);
    const entries = Object.entries(value);
    return Object.fromEntries(entries.map(([key, item]) => [key, read(item, `${field}.${key}`)]));
  };

export const object =
  <F extends Fields>(fields: F): Reader<Shape<F>> =>
  (value, field) => {
    if (!isMap(value)) throw new ContractError(field, "an object", value);
    const read = Object.entries(fields).map(([key, reader]) => [
      key,
      reader(value[key], `${field}.${key}`),
    ]);
    return Object.fromEntries(read.filter(([, item]) => item !== undefined)) as Shape<F>;
  };

export const answer = <T>(address: string, read: Reader<T>): Answer<T> => ({
  address,
  read: (value) => read(value, address),
});
