import { Variable } from "@/types";

const VARIABLE_REGEX = /\{\{([^}]+)\}\}/g;

export function resolveVariables(input: string, variables: Variable[]): string {
  return input.replace(VARIABLE_REGEX, (_match, key) => {
    const variable = variables.find((v) => v.key === key && v.enabled);
    if (variable) {
      return variable.value;
    }
    return _match;
  });
}

export function extractVariables(str: string): string[] {
  const matches = str.matchAll(VARIABLE_REGEX);
  const keys = new Set<string>();
  for (const match of matches) {
    keys.add(match[1]);
  }
  return Array.from(keys);
}
