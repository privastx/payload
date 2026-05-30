"use client";

import {
  Check,
  ChevronDown,
  ChevronRight,
  Edit2,
  Folder,
  FolderOpen,
  Globe,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/stores/app-store";
import type {
  Collection as CollectionType,
  Request as RequestType,
} from "@/types";

export function Sidebar() {
  const {
    collections,
    environments,
    activeEnvironmentId,
    tabs,
    activeTabId,
    setActiveEnvironment,
    addEnvironment,
    updateEnvironment,
    deleteEnvironment,
    addCollection,
    deleteCollection,
    addFolder,
    deleteFolder,
    addRequest,
    deleteRequest,
    updateCollection,
    updateFolder,
    updateRequest,
    setActiveTab,
    openTab,
    addVariable,
    updateVariable,
    deleteVariable,
    toggleVariable,
  } = useAppStore();

  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(
    new Set(),
  );
  const [expandedEnvironments, setExpandedEnvironments] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [contextMenu, setContextMenu] = useState<{
    id: string;
    type: string;
    x: number;
    y: number;
  } | null>(null);
  const [editType, setEditType] = useState<"collection" | "folder" | null>(
    null,
  );
  const [editCollectionId, setEditCollectionId] = useState<string>("");
  const [editingEnvVars, setEditingEnvVars] = useState<string | null>(null);
  const [newVarKey, setNewVarKey] = useState("");
  const [newVarValue, setNewVarValue] = useState("");

  const findRequest = (
    collections: CollectionType[],
    requestId: string,
  ): RequestType | null => {
    for (const collection of collections) {
      for (const folder of collection.folders) {
        const req = folder.requests.find(
          (r: RequestType) => r.id === requestId,
        );
        if (req) return req;
      }
    }
    return null;
  };

  const toggleCollection = (id: string) => {
    setExpandedCollections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddCollection = () => {
    const name = prompt("Collection name:");
    if (name) addCollection(name);
  };

  const handleAddFolder = (collectionId: string) => {
    const name = prompt("Folder name:");
    if (name) addFolder(collectionId, name);
  };

  const handleAddRequest = (collectionId: string, folderId: string) => {
    const name = prompt("Request name:");
    if (name) addRequest(collectionId, folderId, name);
  };

  const startEditCollection = (id: string, name: string) => {
    setEditingId(id);
    setEditValue(name);
    setEditType("collection");
    setEditCollectionId(id);
  };

  const startEditFolder = (
    collectionId: string,
    folderId: string,
    name: string,
  ) => {
    setEditingId(folderId);
    setEditValue(name);
    setEditType("folder");
    setEditCollectionId(collectionId);
  };

  const finishEdit = () => {
    if (editingId && editValue.trim()) {
      if (editType === "collection") {
        updateCollection(editingId, editValue.trim());
      } else if (editType === "folder") {
        updateFolder(editCollectionId, editingId, editValue.trim());
      } else if (editType === null && editCollectionId === "") {
        const env = environments?.find((e) => e.id === editingId);
        if (env) updateEnvironment(editingId, editValue.trim());
      }
    }
    setEditingId(null);
    setEditValue("");
    setEditType(null);
  };

  const handleContextMenu = (e: React.MouseEvent, id: string, type: string) => {
    e.preventDefault();
    setContextMenu({ id, type, x: e.clientX, y: e.clientY });
  };

  const handleContextMenuAction = (action: "rename" | "delete") => {
    if (!contextMenu) return;
    const { id, type } = contextMenu;

    if (action === "rename") {
      if (type === "collection") {
        const collection = collections?.find((c) => c.id === id);
        if (collection) startEditCollection(id, collection.name);
      } else if (type === "folder") {
        const collection = collections?.find((c) => c.id === editCollectionId);
        if (collection) {
          const folder = collection.folders.find((f) => f.id === id);
          if (folder) startEditFolder(editCollectionId, id, folder.name);
        }
      } else if (type === "environment") {
        const env = environments?.find((e) => e.id === id);
        if (env) {
          setEditingId(id);
          setEditValue(env.name);
          setEditType(null);
          setEditCollectionId("");
        }
      } else if (type === "request") {
        const request = findRequest(collections ?? [], id);
        if (request) {
          const newName = prompt("Request name:", request.name);
          if (newName?.trim()) {
            updateRequest(id, { name: newName.trim() });
          }
        }
      }
    } else if (action === "delete") {
      if (type === "collection") {
        deleteCollection(id);
      } else if (type === "folder") {
        deleteFolder(editCollectionId, id);
      } else if (type === "environment") {
        deleteEnvironment(id);
      } else if (type === "request") {
        deleteRequest(id);
      }
    }
    setContextMenu(null);
  };

  return (
    <aside className="flex w-72 flex-col border-r bg-muted/30">
      {/* Environments */}
      <div className="border-b p-2">
        <button
          className="flex w-full items-center justify-between rounded px-2 py-1.5 text-sm font-medium hover:bg-accent"
          onClick={() => setExpandedEnvironments(!expandedEnvironments)}
        >
          <span className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Environments
          </span>
          {expandedEnvironments ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </button>
        {expandedEnvironments && (
          <div className="space-y-0.5 px-1">
            {(environments ?? []).map((env) => (
              <div
                key={env.id}
                className={`flex items-center justify-between rounded px-2 py-1 text-sm cursor-pointer ${
                  env.id === activeEnvironmentId
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent"
                }`}
                onClick={() => setActiveEnvironment(env.id)}
                onContextMenu={(e) =>
                  handleContextMenu(e, env.id, "environment")
                }
              >
                <span className="truncate">{env.name}</span>
                <div className="flex gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 opacity-50 hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingEnvVars(
                        editingEnvVars === env.id ? null : env.id,
                      );
                    }}
                  >
                    <Edit2 className="h-3 w-3" />
                  </Button>
                  {environments.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 opacity-50 hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteEnvironment(env.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-xs"
              onClick={() => {
                const name = prompt("Environment name:");
                if (name) addEnvironment(name);
              }}
            >
              <Plus className="h-3 w-3 mr-1" />
              Add Environment
            </Button>
            {editingEnvVars &&
              (() => {
                const env = environments?.find((e) => e.id === editingEnvVars);
                if (!env) return null;
                return (
                  <div className="mt-1 rounded border p-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Variables
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={() => {
                          setEditingEnvVars(null);
                          setNewVarKey("");
                          setNewVarValue("");
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    {(env.variables ?? []).map((variable) => (
                      <div
                        key={variable.id}
                        className="flex items-center gap-1"
                      >
                        <button
                          onClick={() => toggleVariable(env.id, variable.id)}
                          className={`h-4 w-4 rounded border flex-shrink-0 ${
                            variable.enabled ? "bg-primary" : "bg-transparent"
                          }`}
                        >
                          {variable.enabled && (
                            <Check className="h-3 w-3 text-primary-foreground" />
                          )}
                        </button>
                        <Input
                          value={variable.key}
                          onChange={(e) =>
                            updateVariable(
                              env.id,
                              variable.id,
                              e.target.value,
                              env.variables?.find((v) => v.id === variable.id)
                                ?.value || "",
                            )
                          }
                          placeholder="Key"
                          className="h-7 text-xs flex-1"
                        />
                        <Input
                          value={variable.value}
                          onChange={(e) =>
                            updateVariable(
                              env.id,
                              variable.id,
                              env.variables?.find((v) => v.id === variable.id)
                                ?.key || "",
                              e.target.value,
                            )
                          }
                          placeholder="Value"
                          className="h-7 text-xs flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 flex-shrink-0"
                          onClick={() => deleteVariable(env.id, variable.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-1">
                      <Input
                        value={newVarKey}
                        onChange={(e) => setNewVarKey(e.target.value)}
                        placeholder="Key"
                        className="h-7 text-xs"
                      />
                      <Input
                        value={newVarValue}
                        onChange={(e) => setNewVarValue(e.target.value)}
                        placeholder="Value"
                        className="h-7 text-xs"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 flex-shrink-0"
                        onClick={() => {
                          if (newVarKey.trim()) {
                            addVariable(env.id, newVarKey.trim(), newVarValue);
                            setNewVarKey("");
                            setNewVarValue("");
                          }
                        }}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })()}
          </div>
        )}
      </div>

      {/* Collections */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Collections
          </span>
          <Button variant="ghost" size="icon" onClick={handleAddCollection}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="mb-2 px-2 text-xs text-muted-foreground">
          Ctrl+click a request to open in a new tab
        </div>
        {(collections ?? []).map((collection) => (
          <div key={collection.id} className="mb-1">
            <div
              className={`flex items-center justify-between rounded px-2 py-1 text-sm cursor-pointer ${
                editingId === collection.id ? "bg-accent" : "hover:bg-accent"
              }`}
              onContextMenu={(e) =>
                handleContextMenu(e, collection.id, "collection")
              }
            >
              {editingId === collection.id ? (
                <Input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={finishEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") finishEdit();
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  autoFocus
                  className="h-6 text-sm"
                />
              ) : (
                <>
                  <button
                    className="flex flex-1 items-center gap-1 truncate"
                    onClick={() => toggleCollection(collection.id)}
                  >
                    {expandedCollections.has(collection.id) ? (
                      <FolderOpen className="h-4 w-4 flex-shrink-0" />
                    ) : (
                      <Folder className="h-4 w-4 flex-shrink-0" />
                    )}
                    <span className="truncate">{collection.name}</span>
                  </button>
                  <div className="flex gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 opacity-50 hover:opacity-100"
                      onClick={() =>
                        startEditCollection(collection.id, collection.name)
                      }
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 opacity-50 hover:opacity-100"
                      onClick={() => deleteCollection(collection.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </>
              )}
            </div>
            {expandedCollections.has(collection.id) && (
              <div className="ml-4 space-y-0.5">
                {collection.folders.map((folder) => (
                  <div key={folder.id}>
                    <div
                      className={`flex items-center justify-between rounded px-2 py-1 text-sm cursor-pointer ${
                        editingId === folder.id
                          ? "bg-accent"
                          : "hover:bg-accent"
                      }`}
                      onContextMenu={(e) =>
                        handleContextMenu(e, folder.id, "folder")
                      }
                    >
                      {editingId === folder.id ? (
                        <Input
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={finishEdit}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") finishEdit();
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          autoFocus
                          className="h-6 text-sm"
                        />
                      ) : (
                        <>
                          <button
                            className="flex flex-1 items-center gap-1 truncate"
                            onClick={() =>
                              startEditFolder(
                                collection.id,
                                folder.id,
                                folder.name,
                              )
                            }
                          >
                            <Folder className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{folder.name}</span>
                          </button>
                          <div className="flex gap-0.5">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 opacity-50 hover:opacity-100"
                              onClick={() =>
                                startEditFolder(
                                  collection.id,
                                  folder.id,
                                  folder.name,
                                )
                              }
                            >
                              <Edit2 className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 opacity-50 hover:opacity-100"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteFolder(collection.id, folder.id);
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="ml-4 space-y-0.5">
                      {folder.requests.map((req) => (
                        <div
                          key={req.id}
                          className={`flex items-center justify-between rounded px-2 py-1 text-sm cursor-pointer ${
                            (tabs ?? []).some(
                              (t) => t.savedRequestId === req.id && t.id === activeTabId,
                            )
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-accent"
                          }`}
                          onClick={(e) => {
                            // Both regular and ctrl+click open/focus a tab.
                            // Ctrl+click is kept as an alias for consistency.
                            const existingTab = (tabs ?? []).find(
                              (t) => t.savedRequestId === req.id,
                            );
                            if (existingTab) {
                              setActiveTab(existingTab.id);
                            } else {
                              const request = findRequest(collections, req.id);
                              if (request) openTab(request);
                            }
                          }}
                          onContextMenu={(e) =>
                            handleContextMenu(e, req.id, "request")
                          }
                        >
                          <span className="truncate">{req.name}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 opacity-50 hover:opacity-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteRequest(req.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-xs"
                        onClick={() =>
                          handleAddRequest(collection.id, folder.id)
                        }
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add Request
                      </Button>
                    </div>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={() => handleAddFolder(collection.id)}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add Folder
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 min-w-[160px] rounded border bg-background shadow-md"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <div className="p-1">
            <button
              className="w-full rounded px-2 py-1.5 text-left text-sm hover:bg-accent"
              onClick={() => handleContextMenuAction("rename")}
            >
              Rename
            </button>
            <button
              className="w-full rounded px-2 py-1.5 text-left text-sm text-destructive hover:bg-accent"
              onClick={() => handleContextMenuAction("delete")}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
