"use client";

import { useState, useCallback, type DragEvent, type ChangeEvent } from "react";
import { ArrowUpTrayIcon, DocumentTextIcon, XMarkIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { api } from "~/trpc/react";
import { cn } from "~/lib/utils";
import { Button } from "~/app/_components/ui/button";

interface ParsedInterest {
  subcategory: string;
  interest: string;
}

interface ImportResult {
  addedCount: number;
  totalProcessed: number;
}

export function ImportSection() {
  const [isDragging, setIsDragging] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedInterest[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const importMutation = api.aiSetup.importInterests.useMutation({
    onSuccess: (data) => {
      setImportResult({
        addedCount: data.addedCount,
        totalProcessed: data.totalProcessed,
      });
      setParsedData([]);
      setFileName(null);
    },
  });

  const parseCSV = useCallback((content: string): ParsedInterest[] => {
    const lines = content.trim().split("\n");
    const results: ParsedInterest[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]?.trim();
      if (!line) continue;

      // Skip header row if it looks like a header
      if (i === 0 && line.toLowerCase().includes("subcategory") && line.toLowerCase().includes("interest")) {
        continue;
      }

      // Parse CSV line (handles simple cases and quoted values)
      const parts = line.split(",").map((p) => p.trim().replace(/^["']|["']$/g, ""));

      if (parts.length >= 2 && parts[0] && parts[1]) {
        results.push({
          subcategory: parts[0],
          interest: parts[1],
        });
      }
    }

    return results;
  }, []);

  const handleFile = useCallback((file: File) => {
    setParseError(null);
    setImportResult(null);

    if (!file.name.endsWith(".csv") && !file.name.endsWith(".txt")) {
      setParseError("Please upload a CSV or text file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = parseCSV(content);

        if (parsed.length === 0) {
          setParseError("No valid data found in file. Please check the format.");
          return;
        }

        setParsedData(parsed);
        setFileName(file.name);
      } catch {
        setParseError("Failed to parse file. Please check the format.");
      }
    };
    reader.onerror = () => {
      setParseError("Failed to read file");
    };
    reader.readAsText(file);
  }, [parseCSV]);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleFileInput = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleImport = () => {
    if (parsedData.length > 0) {
      importMutation.mutate({ interests: parsedData });
    }
  };

  const handleClear = () => {
    setParsedData([]);
    setFileName(null);
    setParseError(null);
    setImportResult(null);
  };

  return (
    <div className="flex flex-1 flex-col gap-6">
      {/* Instructions Card */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h3 className="mb-3 text-sm font-medium text-white">Import Content</h3>
        <p className="mb-4 text-sm text-gray-400">
          Upload a CSV file with your interests and categories. The file should have two columns:
        </p>
        <div className="rounded-lg bg-black/30 p-4 font-mono text-xs">
          <div className="text-gray-500">subcategory,interest</div>
          <div className="text-gray-300">Music,Guitar</div>
          <div className="text-gray-300">Sports,Basketball</div>
          <div className="text-gray-300">Technology,Machine Learning</div>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          The header row is optional. Duplicates will be automatically skipped.
        </p>
      </div>

      {/* Success Message */}
      {importResult && (
        <div className="flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4">
          <CheckCircleIcon className="h-5 w-5 text-green-400" />
          <p className="text-sm text-green-300">
            Successfully imported {importResult.addedCount} of {importResult.totalProcessed} interests
          </p>
        </div>
      )}

      {/* Error Message */}
      {parseError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <p className="text-sm text-red-300">{parseError}</p>
        </div>
      )}

      {/* Drop Zone or Preview */}
      {parsedData.length === 0 ? (
        <label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all",
            isDragging
              ? "border-blue-500 bg-blue-500/10"
              : "border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/[0.07]"
          )}
        >
          <input
            type="file"
            accept=".csv,.txt"
            onChange={handleFileInput}
            className="hidden"
          />
          <ArrowUpTrayIcon className={cn(
            "mb-4 h-12 w-12 transition-colors",
            isDragging ? "text-blue-400" : "text-gray-500"
          )} />
          <p className="mb-1 text-sm font-medium text-white">
            Drop files here or click to upload
          </p>
          <p className="text-xs text-gray-500">CSV or text files</p>
        </label>
      ) : (
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          {/* File Header */}
          <div className="mb-4 flex items-center justify-between rounded-lg bg-white/5 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <DocumentTextIcon className="h-5 w-5 text-gray-300" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-white">{fileName}</span>
                <span className="text-xs text-gray-500">
                  {parsedData.length} {parsedData.length === 1 ? "item" : "items"}
                </span>
              </div>
            </div>
            <Button
              onClick={handleClear}
              variant="ghost"
              size="icon-sm"
            >
              <XMarkIcon className="h-4 w-4" />
            </Button>
          </div>

          {/* Preview Table */}
          <div className="max-h-[200px] overflow-hidden rounded-lg border border-white/10">
            <div className="max-h-[200px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-white/10 text-xs uppercase tracking-wider text-gray-400">
                  <tr className="bg-[#0f0f0f]">
                    <th className="px-4 py-3 font-medium">Subcategory</th>
                    <th className="px-4 py-3 font-medium">Interest</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-gray-300">
                  {parsedData.slice(0, 20).map((item, index) => (
                    <tr key={index} className="bg-white/[0.02] hover:bg-white/[0.05]">
                      <td className="px-4 py-2.5">{item.subcategory}</td>
                      <td className="px-4 py-2.5">{item.interest}</td>
                    </tr>
                  ))}
                  {parsedData.length > 20 && (
                    <tr className="bg-white/[0.02]">
                      <td colSpan={2} className="px-4 py-2.5 text-center text-gray-500">
                        ... and {parsedData.length - 20} more items
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Import Button */}
          <Button
            onClick={handleImport}
            disabled={importMutation.isPending}
            className="mt-5 w-full rounded-lg border border-white/20 bg-white px-4 py-2 text-black hover:bg-gray-100"
          >
            {importMutation.isPending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                Importing...
              </>
            ) : (
              `Import ${parsedData.length} Interests`
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

