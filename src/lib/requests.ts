import { Collection, Request } from "@/types";

export function findRequest(
  collections: Collection[],
  requestId: string,
): Request | null {
  for (const collection of collections) {
    for (const folder of collection.folders) {
      const req = folder.requests.find((r) => r.id === requestId);
      if (req) return req;
    }
  }
  return null;
}

export function updateRequestInData(
  collections: Collection[],
  requestId: string,
  updates: Partial<Request>,
): Collection[] {
  return collections.map((collection) => ({
    ...collection,
    folders: collection.folders.map((folder) => ({
      ...folder,
      requests: folder.requests.map((req) =>
        req.id === requestId ? { ...req, ...updates } : req,
      ),
    })),
  }));
}
