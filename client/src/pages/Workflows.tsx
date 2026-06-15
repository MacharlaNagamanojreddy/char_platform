import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Play, Trash2, Edit2, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

/**
 * CHAR Platform - Workflows Page
 * 
 * Manage and execute multi-agent reasoning workflows
 */
export default function Workflows() {
  const { user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  // Fetch projects
  const { data: projectsData } = trpc.projects.list.useQuery(
    { limit: 50, offset: 0 },
    { enabled: !!user }
  );

  // Fetch workflows for selected project
  const { data: workflowsData, refetch: refetchWorkflows } = trpc.workflows.list.useQuery(
    { projectId: selectedProjectId || 0, limit: 50, offset: 0 },
    { enabled: !!selectedProjectId }
  );

  // Delete workflow mutation
  const deleteMutation = trpc.workflows.delete.useMutation({
    onSuccess: () => {
      toast.success("Workflow deleted successfully");
      refetchWorkflows();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete workflow");
    },
  });

  const handleDelete = (workflowId: number) => {
    if (confirm("Are you sure you want to delete this workflow?")) {
      deleteMutation.mutate({ id: workflowId });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-900 text-green-200";
      case "draft":
        return "bg-slate-700 text-slate-200";
      case "archived":
        return "bg-gray-700 text-gray-200";
      default:
        return "bg-slate-700 text-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Workflows</h1>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
            <Plus className="w-4 h-4" />
            New Workflow
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Selector */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-white mb-3">Select Project</h2>
          <div className="flex gap-2 flex-wrap">
            {projectsData?.projects?.map((project: any) => (
              <Button
                key={project.id}
                variant={selectedProjectId === project.id ? "default" : "outline"}
                className={selectedProjectId === project.id
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "border-slate-700 text-slate-300 hover:bg-slate-800"
                }
                onClick={() => setSelectedProjectId(project.id)}
              >
                {project.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Workflows List */}
        {selectedProjectId ? (
          workflowsData?.workflows && workflowsData.workflows.length > 0 ? (
            <div className="space-y-4">
              {workflowsData.workflows.map((workflow: any) => (
                <Card key={workflow.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-white">{workflow.name}</CardTitle>
                        <CardDescription className="text-slate-400">{workflow.description || "No description"}</CardDescription>
                      </div>
                      <Badge className={getStatusColor(workflow.status)}>
                        {workflow.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(workflow.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 gap-2"
                      >
                        <Play className="w-4 h-4" />
                        Execute
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-slate-700 text-slate-300 hover:bg-slate-800"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-900 text-red-400 hover:bg-red-900/20"
                        onClick={() => handleDelete(workflow.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-lg">
              <h3 className="text-lg font-semibold text-white mb-2">No workflows yet</h3>
              <p className="text-slate-400 mb-4">Create your first workflow in this project</p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                <Plus className="w-4 h-4" />
                New Workflow
              </Button>
            </div>
          )
        ) : (
          <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-2">Select a project</h3>
            <p className="text-slate-400">Choose a project above to view and manage its workflows</p>
          </div>
        )}
      </main>
    </div>
  );
}
