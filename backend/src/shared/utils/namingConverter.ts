export function camelToSnakeCase(key: string): string {
  return key.replace(/([A-Z])/g, "_$1").toLowerCase();
}

export function snakeToCamelCase(key: string): string {
  return key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
}

export function convertObjectKeysToSnakeCase<T>(obj: object): T {
  const newObj = {} as T;
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      newObj[camelToSnakeCase(key)] = obj[key];
    }
  }
  return newObj;
}

export function convertObjectKeysToCamelCase<T>(obj: object): T {
  const newObj = {} as T;
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      newObj[snakeToCamelCase(key)] = obj[key];
    }
  }
  return newObj;
}
