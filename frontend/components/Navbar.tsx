"use client";

import Link from "next/link";
import { Upload, PieChart, FileText } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { name: "Upload", href: "/", icon: Upload },
    { name: "Dashboard", href: "/dashboard", icon: PieChart },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/70 border-b border-gray-200/50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg shadow-lg shadow-indigo-200">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
            OCR Scanner
          </span>
        </div>
        
        <div className="flex space-x-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300",
                  isActive 
                    ? "bg-indigo-50 text-indigo-700 font-medium" 
                    : "text-gray-600 hover:bg-gray-50 hover:text-indigo-600"
                )}
              >
                <link.icon className={cn("h-4 w-4", isActive ? "text-indigo-600" : "")} />
                <span>{link.name}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  );
}
