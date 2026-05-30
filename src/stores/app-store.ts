import { nanoid } from "nanoid";
import { create } from "zustand";

import { loadData, saveData } from "@/lib/persistence";
import { findRequest, updateRequestInData } from "@/lib/requests";
import {
  ApiResponse,
  BodyType,
  Collection,
  DataFile,
  Environment,
  Folder,
  Request,
  Tab,
} from "@/types";

interface AppState {
  // Data
  data: DataFile;
  collections: Collection[];
  environments: Environment[];
  activeEnvironmentId: string;

  // Tabs — the single source of truth for the active request.
  // There is no separate "selectedRequest" mode; clicking a request in the
  // sidebar opens (or focuses) a tab for it.
  tabs: Tab[];
  activeTabId: string | null;

  response: ApiResponse | null;
  isLoading: boolean;

  // Data actions
  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
  exportData: () => void;
  importData: (file: File) => Promise<void>;
  clearData: () => void;

  // Environment actions
  setActiveEnvironment: (id: string) => void;
  addEnvironment: (name: string) => void;
  updateEnvironment: (id: string, name: string) => void;
  deleteEnvironment: (id: string) => void;
  addVariable: (envId: string, key: string, value: string) => void;
  updateVariable: (envId: string, varId: string, key: string, value: string) => void;
  deleteVariable: (envId: string, varId: string) => void;
  toggleVariable: (envId: string, varId: string) => void;

  // Collection actions
  addCollection: (name: string, description?: string) => void;
  updateCollection: (id: string, name: string, description?: string) => void;
  deleteCollection: (id: string) => void;
  addFolder: (collectionId: string, name: string) => void;
  updateFolder: (collectionId: string, folderId: string, name: string) => void;
  deleteFolder: (collectionId: string, folderId: string) => void;

  // Request actions
  addRequest: (collectionId: string, folderId: string, name: string) => void;
  updateRequest: (requestId: string, updates: Partial<Request>) => void;
  deleteRequest: (requestId: string) => void;

  // Tab actions
  openTab: (request?: Request) => string;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  updateTab: (tabId: string, updates: Partial<Omit<Tab, "id" | "savedRequestId">>) => void;
  saveTab: (tabId: string, asNew?: boolean) => void;

  // Execution actions
  setResponse: (response: ApiResponse) => void;
  setLoading: (loading: boolean) => void;
}

function buildTabFromRequest(request: Request): Tab {
  return {
    id: nanoid(),
    label: request.name,
    method: request.method,
    url: request.url,
    queryParams: request.queryParams,
    headers: request.headers,
    auth: request.auth,
    body: request.body,
    response: null,
    isLoading: false,
    savedRequestId: request.id,
  };
}

function buildTabFromScratch(label = "Untitled"): Tab {
  return {
    id: nanoid(),
    label,
    method: "GET",
    url: "",
    queryParams: [],
    headers: [],
    auth: { type: "none" },
    body: { type: "json" as BodyType, raw: "" },
    response: null,
    isLoading: false,
    savedRequestId: null,
  };
}

function ensureTargetFolder(
  collections: Collection[],
  firstCollection: Collection,
): { updatedCollections: Collection[]; targetFolderId: string } {
  if (firstCollection.folders.length > 0) {
    return { updatedCollections: collections, targetFolderId: firstCollection.folders[0].id };
  }
  const newFolder: Folder = { id: nanoid(), name: "General", requests: [] };
  const updatedCollections = collections.map((c) =>
    c.id === firstCollection.id ? { ...c, folders: [newFolder] } : c,
  );
  return { updatedCollections, targetFolderId: newFolder.id };
}

export const useAppStore = create<AppState>()((set, get) => ({
  data: {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    environments: [],
    activeEnvironmentId: "",
    collections: [],
  },
  collections: [],
  environments: [],
  activeEnvironmentId: "",
  tabs: [],
  activeTabId: null,
  response: null,
  isLoading: false,

  loadData: async () => {
    const data = await loadData();
    set({
      data,
      collections: data.collections,
      environments: data.environments,
      activeEnvironmentId: data.activeEnvironmentId,
    });
  },

  saveData: async () => {
    const { collections, environments, activeEnvironmentId } = get();
    const data: DataFile = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      environments,
      activeEnvironmentId,
      collections,
    };
    set({ data });
    await saveData(data);
  },

  exportData: () => {
    const { collections, environments, activeEnvironmentId } = get();
    const data: DataFile = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      environments,
      activeEnvironmentId,
      collections,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payload-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  importData: async (file: File) => {
    try {
      const text = await file.text();
      const imported = JSON.parse(text) as DataFile;
      if (
        !imported.version ||
        !imported.exportedAt ||
        !imported.environments ||
        !imported.activeEnvironmentId ||
        !imported.collections
      ) {
        throw new Error("Invalid data structure");
      }
      set({
        collections: imported.collections,
        environments: imported.environments,
        activeEnvironmentId: imported.activeEnvironmentId,
        data: imported,
        tabs: [],
        activeTabId: null,
        response: null,
      });
    } catch {
      // import failed silently
    }
  },

  clearData: () => {
    set({
      collections: [],
      environments: [],
      activeEnvironmentId: "",
      response: null,
      tabs: [],
      activeTabId: null,
      data: {
        version: "1.0",
        exportedAt: new Date().toISOString(),
        environments: [],
        activeEnvironmentId: "",
        collections: [],
      },
    });
  },

  setActiveEnvironment: (id) => set({ activeEnvironmentId: id }),

  addEnvironment: (name) => {
    const newEnv: Environment = { id: nanoid(), name, variables: [] };
    set({ environments: [...(get().environments ?? []), newEnv], activeEnvironmentId: newEnv.id });
  },

  updateEnvironment: (id, name) => {
    set({
      environments: (get().environments ?? []).map((e) => (e.id === id ? { ...e, name } : e)),
    });
  },

  deleteEnvironment: (id) => {
    const { environments, activeEnvironmentId } = get();
    set({
      environments: (environments ?? []).filter((e) => e.id !== id),
      activeEnvironmentId: activeEnvironmentId === id ? "" : activeEnvironmentId,
    });
  },

  addVariable: (envId, key, value) => {
    set({
      environments: (get().environments ?? []).map((e) =>
        e.id === envId
          ? { ...e, variables: [...e.variables, { id: nanoid(), key, value, enabled: true }] }
          : e,
      ),
    });
  },

  updateVariable: (envId, varId, key, value) => {
    set({
      environments: (get().environments ?? []).map((e) =>
        e.id === envId
          ? { ...e, variables: e.variables.map((v) => (v.id === varId ? { ...v, key, value } : v)) }
          : e,
      ),
    });
  },

  deleteVariable: (envId, varId) => {
    set({
      environments: (get().environments ?? []).map((e) =>
        e.id === envId
          ? { ...e, variables: e.variables.filter((v) => v.id !== varId) }
          : e,
      ),
    });
  },

  toggleVariable: (envId, varId) => {
    set({
      environments: (get().environments ?? []).map((e) =>
        e.id === envId
          ? { ...e, variables: e.variables.map((v) => (v.id === varId ? { ...v, enabled: !v.enabled } : v)) }
          : e,
      ),
    });
  },

  addCollection: (name, description = "") => {
    const newCollection: Collection = { id: nanoid(), name, description, folders: [] };
    set({ collections: [...(get().collections ?? []), newCollection] });
  },

  updateCollection: (id, name, description?) => {
    set({
      collections: (get().collections ?? []).map((c) =>
        c.id === id ? { ...c, name, description: description ?? c.description } : c,
      ),
    });
  },

  deleteCollection: (id) => {
    set({ collections: (get().collections ?? []).filter((c) => c.id !== id) });
  },

  addFolder: (collectionId, name) => {
    set({
      collections: (get().collections ?? []).map((c) =>
        c.id === collectionId
          ? { ...c, folders: [...c.folders, { id: nanoid(), name, requests: [] }] }
          : c,
      ),
    });
  },

  updateFolder: (collectionId, folderId, name) => {
    set({
      collections: (get().collections ?? []).map((c) =>
        c.id === collectionId
          ? { ...c, folders: c.folders.map((f) => (f.id === folderId ? { ...f, name } : f)) }
          : c,
      ),
    });
  },

  deleteFolder: (collectionId, folderId) => {
    set({
      collections: (get().collections ?? []).map((c) =>
        c.id === collectionId
          ? { ...c, folders: c.folders.filter((f) => f.id !== folderId) }
          : c,
      ),
    });
  },

  addRequest: (collectionId, folderId, name) => {
    const newRequest: Request = {
      id: nanoid(),
      name,
      method: "GET",
      url: "",
      headers: [],
      auth: { type: "none" },
      body: { type: "json", raw: "" },
      queryParams: [],
    };
    set({
      collections: (get().collections ?? []).map((c) =>
        c.id === collectionId
          ? {
              ...c,
              folders: c.folders.map((f) =>
                f.id === folderId ? { ...f, requests: [...f.requests, newRequest] } : f,
              ),
            }
          : c,
      ),
    });
  },

  updateRequest: (requestId, updates) => {
    set({ collections: updateRequestInData(get().collections ?? [], requestId, updates) });
  },

  deleteRequest: (requestId) => {
    set({
      collections: (get().collections ?? []).map((c) => ({
        ...c,
        folders: c.folders.map((f) => ({
          ...f,
          requests: f.requests.filter((r) => r.id !== requestId),
        })),
      })),
    });
  },

  openTab: (request?) => {
    const newTab = request ? buildTabFromRequest(request) : buildTabFromScratch();
    set({ tabs: [...(get().tabs ?? []), newTab], activeTabId: newTab.id });
    return newTab.id;
  },

  closeTab: (tabId) => {
    const { tabs, activeTabId } = get();
    const updated = (tabs ?? []).filter((t) => t.id !== tabId);
    let newActiveTabId = activeTabId;
    if (activeTabId === tabId) {
      const currentIndex = (tabs ?? []).findIndex((t) => t.id === tabId);
      const nextTab = updated[Math.max(0, currentIndex - 1)];
      newActiveTabId = nextTab?.id ?? null;
    }
    set({ tabs: updated, activeTabId: newActiveTabId });
  },

  setActiveTab: (tabId) => {
    set({ activeTabId: tabId });
  },

  updateTab: (tabId, updates) => {
    set({
      tabs: (get().tabs ?? []).map((t) => (t.id === tabId ? { ...t, ...updates } : t)),
    });
  },

  saveTab: (tabId, asNew = false) => {
    const { tabs, collections } = get();
    const tab = (tabs ?? []).find((t) => t.id === tabId);
    if (!tab) return;

    const cols = collections ?? [];

    // Update existing saved request in place
    if (tab.savedRequestId && !asNew) {
      const existing = findRequest(cols, tab.savedRequestId);
      set({
        collections: updateRequestInData(cols, tab.savedRequestId, {
          method: tab.method,
          url: tab.url,
          headers: tab.headers,
          auth: tab.auth,
          body: tab.body,
          queryParams: tab.queryParams,
          name: existing?.name ?? tab.label,
        }),
      });
      return;
    }

    // Create a new request in the first available collection/folder
    if (cols.length === 0) return;

    const { updatedCollections, targetFolderId } = ensureTargetFolder(cols, cols[0]);

    const newRequest: Request = {
      id: nanoid(),
      name: asNew && tab.savedRequestId ? `${tab.label} (copy)` : tab.label,
      method: tab.method,
      url: tab.url,
      headers: tab.headers,
      auth: tab.auth,
      body: tab.body,
      queryParams: tab.queryParams,
    };

    set({
      collections: updatedCollections.map((c) =>
        c.id === cols[0].id
          ? {
              ...c,
              folders: c.folders.map((f) =>
                f.id === targetFolderId
                  ? { ...f, requests: [...f.requests, newRequest] }
                  : f,
              ),
            }
          : c,
      ),
      tabs: (tabs ?? []).map((t) =>
        t.id === tabId
          ? { ...t, savedRequestId: newRequest.id, label: newRequest.name }
          : t,
      ),
    });
  },

  setResponse: (response) => {
    const { activeTabId, tabs } = get();
    if (activeTabId) {
      set({
        tabs: (tabs ?? []).map((t) =>
          t.id === activeTabId ? { ...t, response, isLoading: false } : t,
        ),
        response,
      });
    } else {
      set({ response, isLoading: false });
    }
  },

  setLoading: (loading) => {
    const { activeTabId, tabs } = get();
    if (activeTabId) {
      set({
        tabs: (tabs ?? []).map((t) =>
          t.id === activeTabId ? { ...t, isLoading: loading } : t,
        ),
        isLoading: loading,
      });
    } else {
      set({ isLoading: loading });
    }
  },
}));
