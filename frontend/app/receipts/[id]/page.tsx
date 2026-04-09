"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { ReceiptsAPI } from "@/lib/api";
import ReceiptCard from "@/components/ReceiptCard";
import ItemTable from "@/components/ItemTable";
import { ArrowLeft, Trash2 } from "lucide-react";

export default function ReceiptDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();
  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReceipt() {
      try {
        const data = await ReceiptsAPI.getById(id);
        setReceipt(data);
      } catch (error) {
        console.error("Failed to load receipt", error);
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      loadReceipt();
    }
  }, [id]);

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this receipt? This action cannot be undone.")) {
      try {
        await ReceiptsAPI.delete(id);
        router.push("/dashboard");
      } catch (err) {
        console.error("Failed to delete", err);
        alert("Failed to delete receipt");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold justify-center text-gray-700">Receipt not found</h2>
        <button onClick={() => router.push("/")} className="mt-4 text-indigo-600 hover:underline">
          Go back home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up pb-12">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => router.back()} 
          className="flex items-center space-x-2 text-gray-500 hover:text-indigo-600 transition-colors bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        
        <button 
          onClick={handleDelete}
          className="flex items-center space-x-2 text-red-500 hover:!text-white hover:bg-red-500 transition-colors bg-white px-4 py-2 rounded-full border border-red-100 shadow-sm"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete</span>
        </button>
      </div>

      <ReceiptCard receipt={receipt} />

      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <span className="bg-indigo-100 text-indigo-700 w-8 h-8 rounded-full flex items-center justify-center text-sm mr-3">
            {receipt.items?.length || 0}
          </span>
          Receipt Items
        </h3>
        <ItemTable items={receipt.items || []} />
      </div>
    </div>
  );
}
