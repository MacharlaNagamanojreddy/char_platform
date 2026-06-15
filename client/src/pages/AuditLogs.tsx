import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Filter, Clock, User } from "lucide-react";
import { trpc } from "@/lib/trpc";

/**
 * CHAR Platform - Audit Logs Page
 * 
 * View and export activity logs for compliance and debugging
 */
export default function AuditLogs() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    action: "all",
    resource: "all",
    dateRange: "all",
  });

  // Fetch audit logs
  const { data: logsData, isLoading } = trpc.audit.getLogs.useQuery(
    {
      action: filters.action === "all" ? undefined : filters.action,
      resource: filters.resource === "all" ? undefined : filters.resource,
      limit: 100,
      offset: 0,
    },
    { enabled: !!user }
  );

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      create: "bg-green-900 text-green-200",
      update: "bg-blue-900 text-blue-200",
      delete: "bg-red-900 text-red-200",
      execute: "bg-purple-900 text-purple-200",
      login: "bg-cyan-900 text-cyan-200",
      logout: "bg-slate-700 text-slate-200",
    };
    return colors[action] || "bg-slate-700 text-slate-200";
  };

  const getResourceColor = (resource: string) => {
    const colors: Record<string, string> = {
      project: "bg-blue-900/20 text-blue-300",
      workflow: "bg-purple-900/20 text-purple-300",
      agent: "bg-green-900/20 text-green-300",
      file: "bg-orange-900/20 text-orange-300",
      user: "bg-cyan-900/20 text-cyan-300",
    };
    return colors[resource] || "bg-slate-800/20 text-slate-300";
  };

  const handleExport = () => {
    // TODO: Implement CSV export
    console.log("Exporting audit logs...");
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <Button
            onClick={handleExport}
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="bg-slate-900 border-slate-800 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Action</label>
                <Select value={filters.action} onValueChange={(value) => setFilters({ ...filters, action: value })}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="all">All Actions</SelectItem>
                    <SelectItem value="create">Create</SelectItem>
                    <SelectItem value="update">Update</SelectItem>
                    <SelectItem value="delete">Delete</SelectItem>
                    <SelectItem value="execute">Execute</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-2 block">Resource</label>
                <Select value={filters.resource} onValueChange={(value) => setFilters({ ...filters, resource: value })}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="all">All Resources</SelectItem>
                    <SelectItem value="project">Projects</SelectItem>
                    <SelectItem value="workflow">Workflows</SelectItem>
                    <SelectItem value="agent">Agents</SelectItem>
                    <SelectItem value="file">Files</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-2 block">Date Range</label>
                <Select value={filters.dateRange} onValueChange={(value) => setFilters({ ...filters, dateRange: value })}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logs List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="text-slate-400">Loading audit logs...</div>
          </div>
        ) : logsData?.logs && logsData.logs.length > 0 ? (
          <div className="space-y-3">
            {logsData.logs.map((log: any) => (
              <Card key={log.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={getActionColor(log.action)}>
                          {log.action.toUpperCase()}
                        </Badge>
                        <Badge className={getResourceColor(log.resource)}>
                          {log.resource}
                        </Badge>
                      </div>

                      <p className="text-white font-medium">
                        {log.action.charAt(0).toUpperCase() + log.action.slice(1)} {log.resource}
                      </p>

                      <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {log.userId}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>

                      {log.details && (
                        <div className="mt-3 p-2 bg-slate-800/50 rounded text-xs text-slate-400">
                          <pre className="overflow-x-auto">
                            {typeof log.details === "string"
                              ? log.details
                              : JSON.stringify(log.details, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-lg">
            <Clock className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">No audit logs</h3>
            <p className="text-slate-400">No activity matching your filters</p>
          </div>
        )}
      </main>
    </div>
  );
}
