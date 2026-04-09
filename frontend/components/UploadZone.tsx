"use client";

import { useState, useRef } from "react";
import { UploadCloud, FileImage, Loader2, CheckCircle2 } from "lucide-react";
import { ReceiptsAPI } from "@/lib/api";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onUploadSuccess: (data: any) => void;
}

export default function UploadZone({ onUploadSuccess }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
    setIsUploading(true);

    try {
      const data = await ReceiptsAPI.upload(file);
      onUploadSuccess(data);
    } catch (error) {
      console.error(error);
      alert("Failed to process receipt. Please try again or check if backend is running.");
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div 
        className={cn(
          "relative group overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 ease-in-out p-12 text-center flex flex-col items-center justify-center cursor-pointer min-h-[300px]",
          isDragging 
            ? "border-indigo-500 bg-indigo-50/50 scale-[1.02]" 
            : "border-gray-200 bg-white hover:border-indigo-300 hover:bg-gray-50",
          previewUrl && "border-none p-0 cursor-default"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !previewUrl && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleChange} 
          className="hidden" 
          accept="image/*" 
        />

        {previewUrl ? (
          <div className="relative w-full h-[400px] rounded-3xl overflow-hidden shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={previewUrl} 
              alt="Receipt Preview" 
              className={cn(
                "w-full h-full object-cover transition-all duration-700", 
                isUploading ? "scale-105 blur-[2px] brightness-75" : ""
              )}
            />
            {isUploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-900/40 backdrop-blur-sm z-10">
                <Loader2 className="w-12 h-12 text-white animate-spin mb-4" />
                <h3 className="text-xl font-bold text-white tracking-wide">Analyzing Receipt...</h3>
                <p className="text-indigo-100/80 mt-2 text-sm">Extracting data with AI</p>
              </div>
            )}
            {!isUploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-green-900/40 backdrop-blur-sm z-10 opacity-0 animate-fade-in cursor-pointer" onClick={() => setPreviewUrl(null)}>
                <CheckCircle2 className="w-16 h-16 text-white mb-2" />
                <h3 className="text-2xl font-bold text-white shadow-sm">Done!</h3>
                <p className="text-white/80 mt-2">Click to scan another</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center group-hover:bg-indigo-100 transition-colors duration-300">
              <UploadCloud className="w-10 h-10 text-indigo-500" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Drag & Drop your receipt</h3>
              <p className="text-gray-500 mt-2">or click to browse from your device</p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-400 mt-4">
              <FileImage className="w-4 h-4" />
              <span>Supports JPG, PNG</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
