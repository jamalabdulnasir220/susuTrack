import { useState } from "react";
import {
  clearStoredSession,
  getStoredSession,
  setStoredSession,
} from "./api";
import { AuthPage } from "./pages/AuthPage";
import { WorkspacePage } from "./pages/WorkspacePage";
import type { User } from "./types";

function App() {
  const storedSession = getStoredSession();
  const [user, setUser] = useState<User | null>(storedSession?.user ?? null);
  const [token, setToken] = useState<string | null>(storedSession?.token ?? null);

  const handleAuth = (nextToken: string, nextUser: User) => {
    setStoredSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
  };

  const handleLogout = () => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  };

  if (!token || !user) {
    return <AuthPage onAuthenticated={handleAuth} />;
  }

  return <WorkspacePage user={user} onLogout={handleLogout} />;
}

export default App;
