import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

/**
 * CHAR Platform - Agents Page
 * 
 * Manage and configure specialized AI agents
 */
export default function Agents() {
  const { user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  // Fetch projects
  const { data: projectsData } = trpc.projects.list.useQuery(
    { limit: 50, offset: 0 },
    { enabled: !!user }
  );

  // Fetch agents for selected project
  const { data: agentsData, refetch: refetchAgents } = trpc.agents.list.useQuery(
    { projectId: selectedProjectId || 0, limit: 50, offset: 0 },
    { enabled: !!selectedProjectId }
  );

  // Delete agent mutation
  const deleteMutation = trpc.agents.delete.useMutation({
    onSuccess: () => {
      toast.success("Agent deleted successfully");
      refetchAgents();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete agent");
    },
  });

  const handleDelete = (agentId: number) => {
    if (confirm("Are you sure you want to delete this agent?")) {
      deleteMutation.mutate({ id: agentId });
    }
  };

  const getAgentTypeColor = (role: string) => {
    const colors: Record<string, string> = {
      planner: "bg-blue-900 text-blue-200",
      research: "bg-purple-900 text-purple-200",
      developer: "bg-green-900 text-green-200",
      reviewer: "bg-yellow-900 text-yellow-200",
      critic: "bg-red-900 text-red-200",
      memory: "bg-indigo-900 text-indigo-200",
      tool: "bg-cyan-900 text-cyan-200",
      documentation: "bg-orange-900 text-orange-200",
    };
    return colors[role] || "bg-slate-700 text-slate-200";
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Agents</h1>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
            <Plus className="w-4 h-4" />
            New Agent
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

        {/* Agents Grid */}
        {selectedProjectId ? (
          agentsData?.agents && agentsData.agents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agentsData.agents.map((agent: any) => (
                <Card key={agent.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-white flex items-center gap-2">
                          <Zap className="w-4 h-4 text-blue-400" />
                          {agent.name}
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                          {agent.role || "General Purpose"}
                        </CardDescription>
                      </div>
                      <Badge className={getAgentTypeColor(agent.role)}>
                        {agent.role}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-xs text-slate-500 space-y-1">
                      <p><span className="text-slate-400">Model:</span> {agent.model || "gpt-4"}</p>
                      <p><span className="text-slate-400">Tools:</span> {agent.tools ? JSON.parse(agent.tools).length : 0}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 gap-2"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-900 text-red-400 hover:bg-red-900/20"
                        onClick={() => handleDelete(agent.id)}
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
              <Zap className="w-12 h-12 text-slate-500 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">No agents yet</h3>
              <p className="text-slate-400 mb-4">Create your first agent in this project</p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                <Plus className="w-4 h-4" />
                New Agent
              </Button>
            </div>
          )
        ) : (
          <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-2">Select a project</h3>
            <p className="text-slate-400">Choose a project above to view and manage its agents</p>
          </div>
        )}

        {/* Agent Types Reference */}
        <div className="mt-12 bg-slate-900/50 border border-slate-800 rounded-lg p-6">
          <h3 className="text-lg font-bold text-white mb-4">Agent Types</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <Badge className="bg-blue-900 text-blue-200 mb-2">Planner</Badge>
              <p className="text-slate-400">Decomposes complex tasks into subtasks</p>
            </div>
            <div>
              <Badge className="bg-purple-900 text-purple-200 mb-2">Research</Badge>
              <p className="text-slate-400">Retrieves and analyzes information</p>
            </div>
            <div>
              <Badge className="bg-green-900 text-green-200 mb-2">Developer</Badge>
              <p className="text-slate-400">Generates and refines code</p>
            </div>
            <div>
              <Badge className="bg-yellow-900 text-yellow-200 mb-2">Reviewer</Badge>
              <p className="text-slate-400">Validates and reviews outputs</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
