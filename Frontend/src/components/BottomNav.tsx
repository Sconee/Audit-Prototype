import { 
  LayoutDashboard, 
  FolderOpen, 
  ClipboardList, 
  Brain, 
  FileText, 
  Users,
  LogOut 
} from "lucide-react";
import { Button } from "./ui/button";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: FolderOpen, label: "File Manager" },
  { icon: ClipboardList, label: "Audit Analysis" },
  { icon: Brain, label: "Machine Learning" },
  { icon: FileText, label: "Reports" },
  { icon: Users, label: "User Management" },
];

interface BottomNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function BottomNav({ currentPage, onNavigate }: BottomNavProps) {
  return (
    <nav className="bg-[#d8b5e0] border-t-2 border-[#8b5a9e] px-4 py-2">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-0.5 flex-wrap">
          {navItems.map((item) => (
            <Button
              key={item.label}
              variant="ghost"
              onClick={() => onNavigate(item.label)}
              className={`gap-2 hover:bg-[#c8a2d0] text-[#1a0a1f] transition-all hover:scale-105 h-9 ${
                currentPage === item.label ? 'bg-[#c8a2d0]' : ''
              }`}
            >
              <item.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{item.label}</span>
            </Button>
          ))}
        </div>
        
        <Button
          variant="ghost"
          className="gap-2 hover:bg-[#c8a2d0] text-[#1a0a1f] transition-all hover:scale-105 h-9"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Log Out</span>
        </Button>
      </div>
    </nav>
  );
}
