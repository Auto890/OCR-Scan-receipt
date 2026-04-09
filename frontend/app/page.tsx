"use client";

import { useRouter } from "next/navigation";
import UploadZone from "@/components/UploadZone";

export default function Home() {
  const router = useRouter();

  const handleUploadSuccess = (data: any) => {
    // Wait a brief moment to let the success animation play
    setTimeout(() => {
      if (data && data.id) {
        router.push(`/receipts/${data.id}`);
      } else {
        router.push("/dashboard");
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="text-center mb-12 max-w-2xl mx-auto">
        <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-6 pb-2">
          Smart Receipt Scanner
        </h1>
        <p className="text-lg text-gray-500 leading-relaxed">
          Upload your receipts and let our AI instantly extract details and categorize your expenses. Say goodbye to manual data entry.
        </p>
      </div>

      <UploadZone onUploadSuccess={handleUploadSuccess} />
    </div>
  );
}
