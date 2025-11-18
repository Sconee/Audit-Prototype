import { Mail, Search, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function Header() {
  return (
    <header className="bg-[#c8a2d0] px-4 sm:px-6 py-3 flex items-center justify-between border-b-2 border-[#8b5a9e] flex-wrap gap-4">
      <div className="flex items-center gap-4 sm:gap-8">
        <div className="flex items-center">
          <h1 className="font-['K2D',sans-serif] text-[#1a0a1f] whitespace-nowrap" style={{ fontWeight: 800, fontSize: 'clamp(20px, 3vw, 32px)' }}>
            HAKIKISHA
          </h1>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="gap-2 hover:bg-[#b88fc4] text-[#1a0a1f]"
            >
              <span>USER</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Switch Account</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden md:flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            className="hover:bg-[#b88fc4] text-[#1a0a1f] transition-all hover:scale-110"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className="hover:bg-[#b88fc4] text-[#1a0a1f] transition-all hover:scale-110"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <Button 
          variant="ghost" 
          size="icon"
          className="hover:bg-[#b88fc4] text-[#1a0a1f] transition-all hover:scale-110"
        >
          <Mail className="h-5 w-5" />
        </Button>

        <div className="relative">
          <input
            type="text"
            placeholder="SEARCH"
            className="bg-[#b88fc4] text-[#1a0a1f] placeholder:text-[#5a3a5f] px-3 sm:px-4 py-2 pr-10 rounded-md outline-none focus:ring-2 focus:ring-[#8b5a9e] w-32 sm:w-auto"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1a0a1f]" />
        </div>
      </div>
    </header>
  );
}
