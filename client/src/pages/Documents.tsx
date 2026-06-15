import { useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, Trash2, Download, FileText, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

/**
 * CHAR Platform - Documents Page
 * 
 * Manage uploaded documents for RAG knowledge base
 */
export default function Documents() {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch documents
  const { data: filesData, refetch: refetchFiles } = trpc.files.list.useQuery(
    { limit: 50, offset: 0 },
    { enabled: !!user }
  );

  // Delete file mutation
  const deleteMutation = trpc.files.delete.useMutation({
    onSuccess: () => {
      toast.success("Document deleted successfully");
      refetchFiles();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete document");
    },
  });

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const allowedTypes = [
      "application/pdf",
      "text/plain",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/markdown",
      "text/csv",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("File type not supported. Allowed: PDF, TXT, DOCX, Markdown, CSV");
      return;
    }

    if (file.size > 52428800) {
      toast.error("File size exceeds 50MB limit");
      return;
    }

    setIsUploading(true);

    try {
      // TODO: Implement file upload via tRPC
      // For now, show a placeholder
      toast.success("File upload feature coming soon");
    } catch (error) {
      toast.error("Failed to upload file");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = (fileId: number) => {
    if (confirm("Are you sure you want to delete this document?")) {
      deleteMutation.mutate({ id: fileId });
    }
  };

  const getFileIcon = (mimeType: string) => {
    return <FileText className="w-5 h-5 text-blue-400" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Documents</h1>
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Document
              </>
            )}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            accept=".pdf,.txt,.docx,.md,.csv"
            className="hidden"
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Area */}
        <Card className="bg-slate-900 border-slate-800 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Upload Documents</CardTitle>
            <CardDescription className="text-slate-400">
              Upload PDFs, text files, and documents to build your RAG knowledge base
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center cursor-pointer hover:border-slate-600 transition-colors"
            >
              <Upload className="w-12 h-12 text-slate-500 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-1">Drop files here or click to upload</h3>
              <p className="text-sm text-slate-400">Supported: PDF, TXT, DOCX, Markdown, CSV (Max 50MB)</p>
            </div>
          </CardContent>
        </Card>

        {/* Documents List */}
        {filesData?.files && filesData.files.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Your Documents</h2>
            {filesData.files.map((file: any) => (
              <Card key={file.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="mt-1">{getFileIcon(file.mimeType)}</div>
                      <div className="flex-1">
                        <h3 className="text-white font-semibold">{file.name}</h3>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                          <span>{formatFileSize(file.size)}</span>
                          <span>•</span>
                          <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <Badge variant="outline" className="border-slate-700 text-slate-300">
                            {file.mimeType.split("/")[1]?.toUpperCase() || "FILE"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-slate-700 text-slate-300 hover:bg-slate-800"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-900 text-red-400 hover:bg-red-900/20"
                        onClick={() => handleDelete(file.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-lg">
            <FileText className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">No documents yet</h3>
            <p className="text-slate-400 mb-4">Upload documents to build your RAG knowledge base</p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload Document
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
