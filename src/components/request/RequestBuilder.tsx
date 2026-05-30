"use client";

import {
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Plus,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { nanoid } from "nanoid";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { executeRequest, generateCodeSnippets } from "@/lib/requestExecutor";
import { useAppStore } from "@/stores/app-store";
import { AuthType, BodyType, HttpMethod, Tab } from "@/types";

const HTTP_METHODS: HttpMethod[] = [
  "GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS",
];

const AUTH_TYPES: { label: string; value: AuthType }[] = [
  { label: "None", value: "none" },
  { label: "Basic", value: "basic" },
  { label: "Bearer Token", value: "bearer" },
  { label: "API Key", value: "api-key" },
];

const BODY_TYPES: { label: string; value: BodyType }[] = [
  { label: "JSON", value: "json" },
  { label: "Text", value: "text" },
  { label: "XML", value: "xml" },
  { label: "Form URL-encoded", value: "form-urlencoded" },
];

export function RequestBuilder() {
  const {
    tabs,
    activeTabId,
    collections,
    environments,
    activeEnvironmentId,
    updateTab,
    saveTab,
    setLoading,
    setResponse,
    openTab,
    addCollection,
  } = useAppStore();

  // Derive active tab and environment directly — no broken Zustand getters
  const activeTab = activeTabId
    ? (tabs ?? []).find((t) => t.id === activeTabId) ?? null
    : null;

  const activeEnvironment =
    (environments ?? []).find((e) => e.id === activeEnvironmentId) ?? null;

  // UI-only state (not part of the request data)
  const [showMethodDropdown, setShowMethodDropdown] = useState(false);
  const [activeSection, setActiveSection] = useState<"params" | "headers" | "auth" | "body">("params");
  const [showSnippets, setShowSnippets] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const methodRef = useRef<HTMLDivElement>(null);

  // Close method dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (methodRef.current && !methodRef.current.contains(e.target as Node)) {
        setShowMethodDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Ctrl/Cmd+Enter to send
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (activeTab?.url) handleSend();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Helper: update a field on the active tab
  const update = (updates: Partial<Omit<Tab, "id" | "savedRequestId">>) => {
    if (activeTab) updateTab(activeTab.id, updates);
  };

  const addQueryParam = () => {
    update({
      queryParams: [
        ...(activeTab?.queryParams ?? []),
        { id: nanoid(), key: "", value: "", enabled: true },
      ],
    });
  };

  const updateQueryParam = (id: string, field: string, value: string) => {
    update({
      queryParams: (activeTab?.queryParams ?? []).map((p) =>
        p.id === id ? { ...p, [field]: value } : p,
      ),
    });
  };

  const deleteQueryParam = (id: string) => {
    update({ queryParams: (activeTab?.queryParams ?? []).filter((p) => p.id !== id) });
  };

  const toggleQueryParam = (id: string) => {
    update({
      queryParams: (activeTab?.queryParams ?? []).map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p,
      ),
    });
  };

  const addHeader = () => {
    update({
      headers: [
        ...(activeTab?.headers ?? []),
        { id: nanoid(), key: "", value: "", enabled: true },
      ],
    });
  };

  const updateHeader = (id: string, field: string, value: string) => {
    update({
      headers: (activeTab?.headers ?? []).map((h) =>
        h.id === id ? { ...h, [field]: value } : h,
      ),
    });
  };

  const deleteHeader = (id: string) => {
    update({ headers: (activeTab?.headers ?? []).filter((h) => h.id !== id) });
  };

  const toggleHeader = (id: string) => {
    update({
      headers: (activeTab?.headers ?? []).map((h) =>
        h.id === id ? { ...h, enabled: !h.enabled } : h,
      ),
    });
  };

  const handleSend = async () => {
    if (!activeTab) return;

    setIsSending(true);
    setLoading(true);
    setShowSnippets(false);

    try {
      const response = await executeRequest(activeTab, activeEnvironment);
      setResponse(response);
    } catch {
      setResponse({
        status: 0,
        statusText: "Error",
        headers: {},
        data: "",
        duration: 0,
        size: 0,
        error: "Request failed",
      });
    }
    setIsSending(false);
  };

  const handleSave = () => {
    if (!activeTab) {
      // No tab open at all — create a collection if needed, open a blank tab, save it
      if ((collections ?? []).length === 0) addCollection("My Collection");
      const tabId = openTab();
      saveTab(tabId);
      return;
    }
    saveTab(activeTab.id);
  };

  const handleCopySnippet = async () => {
    if (!activeTab) return;
    const snippets = generateCodeSnippets(activeTab, activeEnvironment);
    const snippet = snippets.find((s) => s.label === "Fetch API");
    if (snippet) {
      await navigator.clipboard.writeText(snippet.code);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    }
  };

  // Convenience accessors for the active tab's fields
  const method = activeTab?.method ?? "GET";
  const url = activeTab?.url ?? "";
  const queryParams = activeTab?.queryParams ?? [];
  const headers = activeTab?.headers ?? [];
  const auth = activeTab?.auth ?? { type: "none" as AuthType };
  const body = activeTab?.body ?? { type: "json" as BodyType, raw: "" };
  const hasSavedRequest = !!activeTab?.savedRequestId;

  if (!activeTab) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <div className="text-center space-y-2">
          <p className="text-lg font-medium">No request open</p>
          <p className="text-sm">Select a request from the sidebar or open a new tab</p>
          <Button variant="outline" size="sm" onClick={() => openTab()}>
            New Request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* URL Bar */}
      <div className="flex items-center gap-2 border-b p-3">
        <div ref={methodRef} className="relative">
          <button
            onClick={() => setShowMethodDropdown(!showMethodDropdown)}
            className="flex h-10 items-center rounded border bg-muted px-3 text-sm font-semibold"
          >
            {method}
            {showMethodDropdown ? (
              <ChevronDown className="ml-1 h-4 w-4" />
            ) : (
              <ChevronRight className="ml-1 h-4 w-4" />
            )}
          </button>
          {showMethodDropdown && (
            <div className="absolute z-50 mt-1 min-w-[100px] rounded border bg-background shadow-lg">
              {HTTP_METHODS.map((m) => (
                <button
                  key={m}
                  className={`w-full rounded px-3 py-2 text-left text-sm font-semibold ${
                    m === method ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                  }`}
                  onClick={() => {
                    update({ method: m });
                    setShowMethodDropdown(false);
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>

        <Input
          value={url}
          onChange={(e) => update({ url: e.target.value })}
          placeholder="Enter request URL"
          className="flex-1"
        />

        <Button
          variant="outline"
          size="sm"
          onClick={handleSave}
          disabled={isSending}
          title={hasSavedRequest ? "Update existing request" : "Save as new request"}
        >
          <Save className="h-4 w-4 mr-1" />
          {hasSavedRequest ? "Update" : "Save"}
        </Button>

        <Button onClick={handleSend} disabled={isSending || !url} className="h-10">
          <Send className="h-4 w-4 mr-1" />
          {isSending ? "Sending..." : "Send"}
        </Button>
      </div>

      {/* Section Tabs */}
      <div className="flex border-b">
        {(["params", "headers", "auth", "body"] as const).map((section) => (
          <button
            key={section}
            className={`px-4 py-2 text-sm font-medium capitalize ${
              activeSection === section
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setActiveSection(section)}
          >
            {section}
          </button>
        ))}
      </div>

      {/* Section Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Query Params */}
        {activeSection === "params" && (
          <div className="space-y-2">
            {queryParams.map((param) => (
              <div key={param.id} className="flex items-center gap-2">
                <button
                  onClick={() => toggleQueryParam(param.id)}
                  className={`h-5 w-5 rounded border flex-shrink-0 ${
                    param.enabled ? "bg-primary" : "bg-transparent"
                  }`}
                >
                  {param.enabled && <Check className="h-4 w-4 text-primary-foreground" />}
                </button>
                <Input
                  value={param.key}
                  onChange={(e) => updateQueryParam(param.id, "key", e.target.value)}
                  placeholder="Key"
                  className="flex-1"
                />
                <Input
                  value={param.value}
                  onChange={(e) => updateQueryParam(param.id, "value", e.target.value)}
                  placeholder="Value"
                  className="flex-1"
                />
                <Button variant="ghost" size="icon" onClick={() => deleteQueryParam(param.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addQueryParam}>
              <Plus className="h-4 w-4 mr-1" />
              Add Parameter
            </Button>
          </div>
        )}

        {/* Headers */}
        {activeSection === "headers" && (
          <div className="space-y-2">
            {headers.map((header) => (
              <div key={header.id} className="flex items-center gap-2">
                <button
                  onClick={() => toggleHeader(header.id)}
                  className={`h-5 w-5 rounded border flex-shrink-0 ${
                    header.enabled ? "bg-primary" : "bg-transparent"
                  }`}
                >
                  {header.enabled && <Check className="h-4 w-4 text-primary-foreground" />}
                </button>
                <Input
                  value={header.key}
                  onChange={(e) => updateHeader(header.id, "key", e.target.value)}
                  placeholder="Header name"
                  className="flex-1"
                />
                <Input
                  value={header.value}
                  onChange={(e) => updateHeader(header.id, "value", e.target.value)}
                  placeholder="Header value"
                  className="flex-1"
                />
                <Button variant="ghost" size="icon" onClick={() => deleteHeader(header.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addHeader}>
              <Plus className="h-4 w-4 mr-1" />
              Add Header
            </Button>
          </div>
        )}

        {/* Auth */}
        {activeSection === "auth" && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Auth Type</label>
              <select
                value={auth.type}
                onChange={(e) =>
                  update({ auth: { ...auth, type: e.target.value as AuthType } })
                }
                className="w-full rounded border bg-background px-3 py-2 text-sm"
              >
                {AUTH_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            {auth.type === "bearer" && (
              <div>
                <label className="mb-1 block text-sm font-medium">Token</label>
                <Input
                  value={auth.token ?? ""}
                  onChange={(e) => update({ auth: { ...auth, token: e.target.value } })}
                  placeholder="Enter bearer token"
                />
              </div>
            )}
            {auth.type === "basic" && (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium">Username</label>
                  <Input
                    value={auth.username ?? ""}
                    onChange={(e) => update({ auth: { ...auth, username: e.target.value } })}
                    placeholder="Username"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Password</label>
                  <Input
                    value={auth.password ?? ""}
                    onChange={(e) => update({ auth: { ...auth, password: e.target.value } })}
                    placeholder="Password"
                    type="password"
                  />
                </div>
              </>
            )}
            {auth.type === "api-key" && (
              <>
                <div>
                  <label className="mb-1 block text-sm font-medium">Key Name</label>
                  <Input
                    value={auth.keyName ?? ""}
                    onChange={(e) => update({ auth: { ...auth, keyName: e.target.value } })}
                    placeholder="e.g., X-API-Key"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Key Value</label>
                  <Input
                    value={auth.keyValue ?? ""}
                    onChange={(e) => update({ auth: { ...auth, keyValue: e.target.value } })}
                    placeholder="API key value"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Body */}
        {activeSection === "body" && (
          <div className="space-y-2">
            <select
              value={body.type}
              onChange={(e) => update({ body: { ...body, type: e.target.value as BodyType } })}
              className="rounded border bg-background px-3 py-2 text-sm"
            >
              {BODY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <textarea
              value={body.raw}
              onChange={(e) => update({ body: { ...body, raw: e.target.value } })}
              placeholder={`Enter ${body.type} body...`}
              className="h-64 w-full resize-none rounded border bg-background p-3 font-mono text-sm"
            />
          </div>
        )}
      </div>

      {/* Code Snippets */}
      <div className="border-t">
        <button
          className="flex w-full items-center justify-between px-4 py-2 text-sm"
          onClick={() => setShowSnippets(!showSnippets)}
        >
          <span className="flex items-center gap-2">
            <Code2 className="h-4 w-4" />
            Code Snippets
          </span>
          {showSnippets ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </button>
        {showSnippets && (
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-2"
              onClick={handleCopySnippet}
            >
              {copiedSnippet ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
            <pre className="max-h-48 overflow-auto rounded bg-muted p-3 text-sm">
              {generateCodeSnippets(activeTab, activeEnvironment).find(
                (s) => s.label === "Fetch API",
              )?.code}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
