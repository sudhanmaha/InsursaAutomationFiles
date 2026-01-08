import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useContext } from "react";

import Layout from "./components/Layout";
import HomeDashboard from "./pages/HomeDashboard";
import Workspace from "./pages/Workspace";
import ScriptEditor from "./pages/ScriptEditor";
import Reports from "./pages/Reports";

// ✅ IMPORT THE REAL PAGES
import Scheduler from "./pages/Scheduler";
import DataCenter from "./pages/DataCenter";
import Integrations from "./pages/Integrations";
import Settings from "./pages/Settings"; 
import Login from './pages/Login'; // ✅ The real file

// ❌ DELETED: const LoginPage = () => <div ... >Placeholder</div>; 

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* ✅ FIX: Use the imported 'Login' component, not 'LoginPage' */}
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<PrivateRoute><HomeDashboard /></PrivateRoute>} />
            <Route path="/workspace" element={<PrivateRoute><Workspace /></PrivateRoute>} />
            <Route path="/editor" element={<PrivateRoute><ScriptEditor /></PrivateRoute>} />
            <Route path="/scheduler" element={<PrivateRoute><Scheduler /></PrivateRoute>} />
            <Route path="/datacenter" element={<PrivateRoute><DataCenter /></PrivateRoute>} />
            <Route path="/integrations" element={<PrivateRoute><Integrations /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
            <Route path="/reports" element={<PrivateRoute><Reports /></PrivateRoute>} />

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}