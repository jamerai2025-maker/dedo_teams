import { useEffect, useRef, useState } from "react";

const WS_URL =
  import.meta.env.VITE_WS_URL ||
  `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`;

export function useChat() {
  const wsRef = useRef(null);
  const peerRef = useRef(null);

  const [me, setMe] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [users, setUsers] = useState([]);
  const [peer, setPeerState] = useState(null);
  const [chats, setChats] = useState({});
  const [unread, setUnread] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    return () => wsRef.current?.close();
  }, []);

  const setPeer = (p) => {
    peerRef.current = p;
    setPeerState(p);
    setError("");
    if (p) setUnread((u) => ({ ...u, [p]: 0 }));
  };

  function connect(userId) {
    wsRef.current?.close();
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;
    let registered = false;
    setError("");
    setConnecting(true);

    ws.onopen = () => ws.send(JSON.stringify({ type: "register", userId }));

    ws.onmessage = ({ data }) => {
      const msg = JSON.parse(data);
      switch (msg.type) {
        case "registered":
          registered = true;
          setMe(msg.userId);
          setChats({});
          setUnread({});
          setPeer(null);
          setConnecting(false);
          break;
        case "users":
          setUsers(msg.users.filter((u) => u !== userId));
          break;
        case "dm": {
          const other = msg.from === userId ? msg.to : msg.from;
          setChats((c) => ({ ...c, [other]: [...(c[other] || []), msg] }));
          if (other !== peerRef.current) {
            setUnread((u) => ({ ...u, [other]: (u[other] || 0) + 1 }));
          }
          break;
        }
        case "error":
          setError(msg.message);
          if (!registered) ws.close();
          break;
      }
    };

    ws.onerror = () => setError("Cannot reach server. Is the backend running on port 8080?");

    ws.onclose = () => {
      if (wsRef.current !== ws) return; // ignore stale sockets
      wsRef.current = null;
      setMe(null);
      setUsers([]);
      setPeer(null);
      setConnecting(false);
    };
  }

  const disconnect = () => wsRef.current?.close();

  function send(text) {
    if (wsRef.current?.readyState !== WebSocket.OPEN || !peer) return;
    wsRef.current.send(JSON.stringify({ type: "dm", to: peer, text }));
    setError("");
  }

  return { me, connecting, users, peer, setPeer, chats, unread, error, connect, disconnect, send };
}
