import { useEffect, useRef, useState } from "react";
import { LogOut, MessageSquare, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useChat } from "@/hooks/useChat";

const initials = (name) => name.slice(0, 2).toUpperCase();
const time = (ts) => new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function App() {
  const chat = useChat();
  return chat.me ? <ChatRoom {...chat} /> : <Login {...chat} />;
}

function Login({ connect, connecting, error }) {
  const [name, setName] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (name.trim()) connect(name.trim());
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <MessageSquare className="mx-auto size-8 text-primary" />
          <CardTitle className="text-xl">1:1 WebSocket Chat</CardTitle>
          <CardDescription>Choose a username to join</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <Input
              placeholder="Username (e.g. alice)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={connecting}
              autoFocus
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={!name.trim() || connecting}>
              {connecting ? "Connecting..." : "Join Chat"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function ChatRoom({ me, users, peer, setPeer, chats, unread, error, disconnect, send }) {
  const [query, setQuery] = useState("");
  const [text, setText] = useState("");
  const endRef = useRef(null);
  const messages = chats[peer] || [];
  const visibleUsers = users.filter((u) => u.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, peer]);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    send(text.trim());
    setText("");
  };

  return (
    <div className="h-screen flex items-center justify-center p-3 md:p-6">
      <Card className="w-full max-w-5xl h-full max-h-[760px] flex flex-col overflow-hidden shadow-2xl">
        <header className="px-4 py-3 flex items-center justify-between border-b">
          <div>
            <h1 className="text-sm font-semibold">1:1 WebSocket Chat</h1>
            <p className="text-xs text-emerald-400">Connected as {me}</p>
          </div>
          <Button variant="outline" size="sm" onClick={disconnect}>
            <LogOut /> Disconnect
          </Button>
        </header>

        <div className="flex flex-1 min-h-0">
          {/* Sidebar */}
          <aside className="w-64 border-r flex flex-col">
            <div className="p-3 relative">
              <Search className="size-3.5 absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${users.length} online...`}
                className="pl-8 h-8 text-xs"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {visibleUsers.length === 0 && (
                <p className="text-center text-xs text-muted-foreground py-8">No users online</p>
              )}
              {visibleUsers.map((u) => (
                <button
                  key={u}
                  onClick={() => setPeer(u)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm cursor-pointer",
                    u === peer ? "bg-primary/15" : "hover:bg-accent text-muted-foreground"
                  )}
                >
                  <Avatar>{initials(u)}</Avatar>
                  <span className="flex-1 text-left truncate">{u}</span>
                  {unread[u] > 0 && <Badge variant="destructive">{unread[u]}</Badge>}
                </button>
              ))}
            </div>
          </aside>

          {/* Chat pane */}
          <main className="flex-1 flex flex-col min-w-0">
            <div className="px-4 py-3 border-b text-sm font-semibold">
              {peer ?? <span className="text-muted-foreground font-normal">Select a user to chat</span>}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => {
                const mine = m.from === me;
                return (
                  <div key={i} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[75%] rounded-2xl px-3.5 py-2 text-sm",
                        mine ? "bg-primary text-primary-foreground" : "bg-secondary"
                      )}
                    >
                      <p className="break-words whitespace-pre-wrap">{m.text}</p>
                      <p className="text-[10px] mt-1 text-right opacity-70">{time(m.timestamp)}</p>
                    </div>
                  </div>
                );
              })}
              {error && (
                <div className="flex justify-center">
                  <Badge variant="destructive">{error}</Badge>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={submit} className="p-3 border-t flex gap-2">
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={peer ? `Message ${peer}...` : "Select a user first..."}
                disabled={!peer}
                autoComplete="off"
              />
              <Button type="submit" disabled={!peer || !text.trim()}>
                <Send /> Send
              </Button>
            </form>
          </main>
        </div>
      </Card>
    </div>
  );
}
