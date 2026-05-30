import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data", "payload-data.json");

function readData() {
  try {
    const content = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(content);
  } catch {
    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      environments: [],
      activeEnvironmentId: "",
      collections: [],
    };
  }
}

function writeData(data: unknown) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function GET() {
  const data = readData();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    // Safety net: never overwrite existing populated data with an empty payload.
    // This guards against the client-side race where the save effect fires
    // before loadData resolves on first mount.
    const isEmpty =
      (!data.collections || data.collections.length === 0) &&
      (!data.environments || data.environments.length === 0);

    if (isEmpty) {
      const existing = readData();
      const hasExistingData =
        existing.collections.length > 0 || existing.environments.length > 0;
      if (hasExistingData) {
        return NextResponse.json({ success: true, skipped: true });
      }
    }

    writeData(data);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }
}
