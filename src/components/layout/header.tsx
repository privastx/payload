"use client";

import { Download, Plus, Upload } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";

export function Header() {
  const { exportData, importData, clearData } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importData(file).catch(() => {});
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <header className="flex h-12 items-center justify-between border-b px-4 bg-background">
      <div className="flex items-center gap-2">
        <span className="font-bold text-lg">Payload</span>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportData()}
          title="Export data"
        >
          <Download className="h-4 w-4 mr-1" />
          Export
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          title="Import data"
        >
          <Upload className="h-4 w-4 mr-1" />
          Import
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImport}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (confirm("Clear all data? This cannot be undone.")) {
              clearData();
            }
          }}
          title="Clear all data"
        >
          <Plus className="h-4 w-4 mr-1" />
          Reset
        </Button>
      </div>
    </header>
  );
}
