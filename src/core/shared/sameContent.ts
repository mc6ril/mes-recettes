const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;

export const sameContent = (a: unknown, b: unknown): boolean => {
  if (!isObject(a) || !isObject(b)) {
    return a === b;
  }
  const right = new Map(Object.entries(b));
  const left = Object.entries(a);
  return (
    left.length === right.size &&
    left.every(([key, value]) => right.has(key) && sameContent(value, right.get(key)))
  );
};
