"use client";

import { useEffect, useState } from "react";
import { DashboardAPI } from "@/lib/api";
import CategoryChart from "@/components/CategoryChart";
import { Receipt, ListOrdered, BarChart2, PieChart as PieChartIcon } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');

  useEffect(() => {
    async function loadData() {
      try {
        const response = await DashboardAPI.getSummary();
        setData(response);
      } catch (err) {
        console.error("Error loading dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in-up">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard Insights</h1>
          <p className="text-gray-500 mt-1">Overview of your expenses and scans</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center space-x-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="bg-indigo-100 p-4 rounded-2xl text-indigo-600">
            <Receipt className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-500 font-medium">Total Expenses</p>
            <p className="text-4xl font-extrabold text-gray-800 mt-1">
              ฿{data?.total_expenses?.toFixed(2) || "0.00"}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center space-x-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="bg-purple-100 p-4 rounded-2xl text-purple-600">
            <ListOrdered className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-500 font-medium">Receipts Scanned</p>
            <p className="text-4xl font-extrabold text-gray-800 mt-1">
              {data?.receipt_count || 0}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 pb-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold text-gray-800">Expenses by Category</h2>
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button 
              onClick={() => setChartType('pie')}
              className={`p-2 rounded-md flex items-center transition-all ${chartType === 'pie' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <PieChartIcon className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">Pie</span>
            </button>
            <button 
              onClick={() => setChartType('bar')}
              className={`p-2 rounded-md flex items-center transition-all ${chartType === 'bar' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <BarChart2 className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">Bar</span>
            </button>
          </div>
        </div>
        
        <CategoryChart data={data?.category_breakdown || []} type={chartType} />
      </div>
    </div>
  );
}
