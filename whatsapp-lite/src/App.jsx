import AppRouter from "./router/AppRouter";
import { SocketProvider } from "./context/SocketContext.jsx";
import "./App.css";

export default function App() {
  return (
    <SocketProvider>
      <AppRouter />
    </SocketProvider>
  );
}
