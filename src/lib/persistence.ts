import { DataFile } from "@/types";

const API_BASE = "/api/data";

export async function loadData(): Promise<DataFile> {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error("Failed to load data");
    const data = await res.json();
    if (
      data &&
      typeof data === "object" &&
      "version" in data &&
      "exportedAt" in data &&
      "environments" in data &&
      "activeEnvironmentId" in data &&
      "collections" in data
    ) {
      return data as DataFile;
    }
  } catch {
    console.error("Failed to load data from server");
  }
  return getEmptyData();
}

export async function saveData(data: DataFile): Promise<boolean> {
  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch {
    console.error("Failed to save data to server");
    return false;
  }
}

export function exportData(data: DataFile): void {
  const fileContent = JSON.stringify(data, null, 2);
  const blob = new Blob([fileContent], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `payload-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importData(file: File): Promise<DataFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as DataFile;
        validateData(parsed);
        resolve(parsed);
      } catch {
        reject(new Error("Invalid payload file format"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

export async function clearData(): Promise<boolean> {
  const emptyData = getEmptyData();
  return saveData(emptyData);
}

function validateData(data: unknown): asserts data is DataFile {
  if (
    !data ||
    typeof data !== "object" ||
    !("version" in data) ||
    !("exportedAt" in data) ||
    !("environments" in data) ||
    !("activeEnvironmentId" in data) ||
    !("collections" in data)
  ) {
    throw new Error("Invalid data structure");
  }
}

function getEmptyData(): DataFile {
  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    environments: [],
    activeEnvironmentId: "",
    collections: [],
  };
}
