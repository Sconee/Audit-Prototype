import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { DashboardContent } from "./components/DashboardContent";
import { AuditAnalysisContent } from "./components/AuditAnalysisContent";
import { FileManagerContent } from "./components/FileManagerContent";
import { MachineLearningContent } from "./components/MachineLearningContent";
import { ReportsContent } from "./components/ReportsContent";
import { UserManagementContent } from "./components/UserManagementContent";
import { SignUpContent } from "./components/SignUpContent";
import { SignInContent } from "./components/SignInContent";
import { useState } from "react";

export default function App() {
  const [currentPage, setCurrentPage] = useState("Dashboard");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<"signin" | "signup">("signin");

  const renderContent = () => {
    switch (currentPage) {
      case "Dashboard":
        return <DashboardContent />;
      case "Audit Analysis":
        return <AuditAnalysisContent />;
      case "File Manager":
        return <FileManagerContent />;
      case "Machine Learning":
        return <MachineLearningContent />;
      case "Reports":
        return <ReportsContent />;
      case "User Management":
        return <UserManagementContent />;
      default:
        return <DashboardContent />;
    }
  };

  // Show sign-in or sign-up page if not authenticated
  if (!isAuthenticated) {
    if (authView === "signup") {
      return (
        <SignUpContent 
          onSignUpSuccess={() => setIsAuthenticated(true)}
          onSwitchToSignIn={() => setAuthView("signin")}
        />
      );
    }
    return (
      <SignInContent 
        onSignInSuccess={() => setIsAuthenticated(true)}
        onSwitchToSignUp={() => setAuthView("signup")}
      />
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#f5f5f7] overflow-hidden">
      <Header />
      <main className="flex-1 overflow-y-auto">
        {renderContent()}
      </main>
      <BottomNav currentPage={currentPage} onNavigate={setCurrentPage} />
    </div>
  );
}
