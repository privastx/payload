"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";

export function ResponseViewer() {
  const { response } = useAppStore();
  const [activeTab, setActiveTab] = useState<"body" | "headers">("body");
  const [copied, setCopied] = useState(false);

  if (!response) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p className="text-lg font-medium">No response yet</p>
          <p className="text-sm">Send a request to see the response here</p>
        </div>
      </div>
    );
  }

  const formatDuration = (ms: number): string => {
    if (ms < 1000) return `${ms} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const getStatusColor = (status: number): string => {
    if (status === 0) return "text-red-500";
    if (status < 300) return "text-green-500";
    if (status < 400) return "text-yellow-500";
    return "text-red-500";
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(response.data);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parseJson = (data: string): string => {
    try {
      return JSON.stringify(JSON.parse(data), null, 2);
    } catch {
      return data;
    }
  };

  const isJson =
    response.data.trim().startsWith("{") ||
    response.data.trim().startsWith("[");

  const bodyContent = isJson ? parseJson(response.data) : response.data;

  return (
    <div className="flex h-full flex-col">
      {/* Response Stats Bar */}
      <div className="flex items-center gap-4 border-b px-4 py-2 text-sm shrink-0">
        <span className={`font-bold ${getStatusColor(response.status)}`}>
          {response.status} {response.statusText}
        </span>
        <span className="text-muted-foreground">
          {formatDuration(response.duration)}
        </span>
        <span className="text-muted-foreground">
          {formatSize(response.size)}
        </span>
        {response.error && (
          <span className="ml-auto text-red-500">{response.error}</span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b shrink-0">
        {(["body", "headers"] as const).map((tab) => (
          <button
            key={tab}
            className={`px-4 py-2 text-sm font-medium capitalize ${
              activeTab === tab
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-auto min-h-0">
        {activeTab === "body" && (
          <div className="relative h-full">
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-2 z-10"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
            <pre className="h-full overflow-auto p-4 font-mono text-sm bg-muted rounded whitespace-pre">
              {isJson ? (
                <code
                  dangerouslySetInnerHTML={{
                    __html: syntaxHighlight(bodyContent),
                  }}
                />
              ) : (
                <code>{bodyContent}</code>
              )}
            </pre>
          </div>
        )}
        {activeTab === "headers" && (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted">
                <th className="px-4 py-2 text-left font-medium">Header</th>
                <th className="px-4 py-2 text-left font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(response.headers).map(([key, value]) => (
                <tr key={key} className="border-b">
                  <td className="whitespace-nowrap px-4 py-2 font-mono text-xs">
                    {key}
                  </td>
                  <td className="px-4 py-2 font-mono text-xs break-all">
                    {value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function syntaxHighlight(json: string): string {
  if (!json) return "";
  // Escape HTML first, then apply syntax highlighting to avoid
  // double-escaping or injecting raw < > & into the output.
  const escaped = json
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      let cls = "text-orange-500"; // number
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = "text-blue-500"; // key
        } else {
          cls = "text-green-600"; // string
        }
      } else if (/true|false/.test(match)) {
        cls = "text-purple-500"; // boolean
      } else if (/null/.test(match)) {
        cls = "text-gray-400"; // null
      }
      return `<span class="${cls}">${match}</span>`;
    },
  );
}
