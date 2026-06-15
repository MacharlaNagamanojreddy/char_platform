import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Zap, Brain, MessageSquare, FileUp, BarChart3, Settings, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

/**
 * CHAR Platform - Home Page
 * 
 * Landing page for authenticated users showing dashboard overview
 * and quick access to main features.
 */
export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Brain className="w-12 h-12 text-blue-400" />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                CHAR
              </h1>
            </div>
            <h2 className="text-3xl font-bold text-white">
              Collaborative Hierarchical AI Reasoning
            </h2>
            <p className="text-xl text-slate-300">
              Orchestrate multi-agent AI workflows for complex reasoning tasks
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-4">
              <Zap className="w-6 h-6 text-blue-400 mb-2" />
              <h3 className="font-semibold text-white mb-1">Multi-Agent Orchestration</h3>
              <p className="text-sm text-slate-400">Coordinate specialized AI agents for complex reasoning</p>
            </div>
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-4">
              <MessageSquare className="w-6 h-6 text-cyan-400 mb-2" />
              <h3 className="font-semibold text-white mb-1">Real-Time Chat</h3>
              <p className="text-sm text-slate-400">Stream responses with markdown rendering</p>
            </div>
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-4">
              <FileUp className="w-6 h-6 text-purple-400 mb-2" />
              <h3 className="font-semibold text-white mb-1">RAG System</h3>
              <p className="text-sm text-slate-400">Upload documents for context-aware reasoning</p>
            </div>
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-4">
              <BarChart3 className="w-6 h-6 text-green-400 mb-2" />
              <h3 className="font-semibold text-white mb-1">Execution Traces</h3>
              <p className="text-sm text-slate-400">Monitor agent reasoning step by step</p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              Sign In with Manus
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold text-white">CHAR</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400">
              Welcome, <span className="text-blue-400 font-semibold">{user?.name || user?.email}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-white hover:bg-slate-800"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              {isLoggingOut ? "Logging out..." : "Logout"}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Quick Stats */}
          <Card 
            className="bg-slate-900 border-slate-800 cursor-pointer hover:border-slate-700 transition-colors"
            onClick={() => setLocation("/projects")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-400" />
                Projects
              </CardTitle>
              <CardDescription>Active AI reasoning projects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">0</div>
              <p className="text-xs text-slate-400 mt-2">Create your first project to get started</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-slate-900 border-slate-800 cursor-pointer hover:border-slate-700 transition-colors"
            onClick={() => setLocation("/workflows")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                Workflows
              </CardTitle>
              <CardDescription>Multi-agent reasoning workflows</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">0</div>
              <p className="text-xs text-slate-400 mt-2">Design workflows with specialized agents</p>
            </CardContent>
          </Card>

          <Card 
            className="bg-slate-900 border-slate-800 cursor-pointer hover:border-slate-700 transition-colors"
            onClick={() => setLocation("/documents")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-white flex items-center gap-2">
                <FileUp className="w-5 h-5 text-purple-400" />
                Documents
              </CardTitle>
              <CardDescription>Uploaded RAG knowledge sources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">0</div>
              <p className="text-xs text-slate-400 mt-2">Upload PDFs and documents for context</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 space-y-4">
          <h2 className="text-xl font-bold text-white">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              className="border border-slate-700 text-slate-300 hover:bg-slate-800 h-auto flex flex-col items-start p-4 rounded-lg cursor-pointer transition-colors"
              onClick={() => setLocation("/projects")}
            >
              <Brain className="w-6 h-6 mb-2 text-blue-400" />
              <span className="font-semibold">New Project</span>
              <span className="text-xs text-slate-400">Create a new AI project</span>
            </div>

            <div
              className="border border-slate-700 text-slate-300 hover:bg-slate-800 h-auto flex flex-col items-start p-4 rounded-lg cursor-pointer transition-colors"
              onClick={() => setLocation("/workflows")}
            >
              <Zap className="w-6 h-6 mb-2 text-cyan-400" />
              <span className="font-semibold">New Workflow</span>
              <span className="text-xs text-slate-400">Design a multi-agent workflow</span>
            </div>

            <div
              className="border border-slate-700 text-slate-300 hover:bg-slate-800 h-auto flex flex-col items-start p-4 rounded-lg cursor-pointer transition-colors"
              onClick={() => setLocation("/documents")}
            >
              <FileUp className="w-6 h-6 mb-2 text-purple-400" />
              <span className="font-semibold">Upload Document</span>
              <span className="text-xs text-slate-400">Add knowledge source</span>
            </div>

            <div
              className="border border-slate-700 text-slate-300 hover:bg-slate-800 h-auto flex flex-col items-start p-4 rounded-lg cursor-pointer transition-colors"
              onClick={() => setLocation("/settings")}
            >
              <Settings className="w-6 h-6 mb-2 text-green-400" />
              <span className="font-semibold">Settings</span>
              <span className="text-xs text-slate-400">Configure preferences</span>
            </div>
          </div>
        </div>

        {/* Getting Started */}
        <div className="mt-12 bg-gradient-to-r from-blue-900/20 to-cyan-900/20 border border-blue-800/50 rounded-lg p-6">
          <h3 className="text-lg font-bold text-white mb-3">Getting Started</h3>
          <ol className="space-y-2 text-slate-300 text-sm">
            <li>1. Create a new project to organize your AI reasoning workflows</li>
            <li>2. Define specialized agents with specific roles and system prompts</li>
            <li>3. Upload documents to build a knowledge base for RAG context</li>
            <li>4. Create workflows that orchestrate multiple agents for complex reasoning</li>
            <li>5. Execute workflows and monitor agent reasoning in real-time</li>
          </ol>
        </div>
      </main>
    </div>
  );
}
