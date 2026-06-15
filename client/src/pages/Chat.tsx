import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

/**
 * CHAR Platform - Chat Page
 * 
 * Real-time chat interface with streaming LLM responses
 */
export default function Chat() {
  const { user } = useAuth();
  const [workflowId, setWorkflowId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch message history
  const { data: historyData, refetch: refetchHistory } = trpc.chat.getHistory.useQuery(
    { workflowId: workflowId || 0, limit: 50, offset: 0 },
    { enabled: !!workflowId }
  );

  // Send message mutation
  const sendMutation = trpc.chat.send.useMutation({
    onSuccess: () => {
      setInputValue("");
      refetchHistory();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send message");
      setIsLoading(false);
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load history
  useEffect(() => {
    if (historyData?.messages) {
      setMessages(
        historyData.messages.map((msg: any) => ({
          id: msg.id?.toString() || Math.random().toString(),
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.createdAt),
        }))
      );
    }
  }, [historyData]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !workflowId) {
      toast.error("Please select a workflow and enter a message");
      return;
    }

    // Add user message to UI immediately
    const userMessage: Message = {
      id: Math.random().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    setIsLoading(true);
    sendMutation.mutate({
      workflowId,
      content: inputValue,
    });

    // Simulate assistant response (in production, use WebSocket for streaming)
    setTimeout(() => {
      const assistantMessage: Message = {
        id: Math.random().toString(),
        role: "assistant",
        content: "This is a placeholder response. In production, this would be streamed from the LLM.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-white">Chat</h1>
          <p className="text-sm text-slate-400">Real-time conversation with AI agents</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col">
        {/* Messages Container */}
        <div className="flex-1 space-y-4 mb-4 overflow-y-auto max-h-[calc(100vh-300px)]">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">No messages yet</h3>
                <p className="text-slate-400">Start a conversation with the AI agents</p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <Card
                  className={`max-w-md px-4 py-3 ${
                    message.role === "user"
                      ? "bg-blue-600 text-white border-blue-500"
                      : "bg-slate-800 text-slate-100 border-slate-700"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <Streamdown>{message.content}</Streamdown>
                  ) : (
                    <p>{message.content}</p>
                  )}
                  <p className="text-xs opacity-70 mt-2">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </Card>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <Card className="bg-slate-800 text-slate-100 border-slate-700 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Thinking...</span>
                </div>
              </Card>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-slate-800 pt-4 space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Type your message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={isLoading}
              className="bg-slate-800 border-slate-700 text-white placeholder-slate-500"
            />
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </Button>
          </div>
          <p className="text-xs text-slate-500">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </main>
    </div>
  );
}
