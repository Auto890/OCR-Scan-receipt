import { CalendarDays, Store, CreditCard, CheckCircle2, AlertCircle } from "lucide-react";

interface ReceiptCardProps {
  receipt: any;
}

export default function ReceiptCard({ receipt }: ReceiptCardProps) {
  if (!receipt) return null;

  return (
    <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 h-full relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-50 rounded-bl-full -z-10 opacity-70"></div>
      
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
            <Store className="w-6 h-6 text-indigo-600" />
            <span>{receipt.vendor_name || "Unknown Vendor"}</span>
          </h2>
          {receipt.receipt_date && (
            <p className="text-gray-500 flex items-center space-x-1 mt-2">
              <CalendarDays className="w-4 h-4" />
              <span>{receipt.receipt_date}</span>
            </p>
          )}
        </div>
        
        <div className="text-right">
          <p className="text-sm font-medium text-gray-500 mb-1">Total Amount</p>
          <p className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
            {receipt.total_amount?.toFixed(2) || "0.00"} {receipt.currency}
          </p>
        </div>
      </div>

      <div className="flex space-x-4 mb-6">
        {receipt.payment_method && (
          <div className="flex items-center space-x-2 bg-gray-50 px-3 py-1.5 rounded-lg text-sm text-gray-600 border border-gray-100">
            <CreditCard className="w-4 h-4" />
            <span>{receipt.payment_method}</span>
          </div>
        )}
        
        {receipt.status === "APPROVED" ? (
          <div className="flex items-center space-x-2 bg-green-50/50 px-3 py-1.5 rounded-lg text-sm text-green-700 border border-green-100">
            <CheckCircle2 className="w-4 h-4" />
            <span>Auto-Verified</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 bg-amber-50/50 px-3 py-1.5 rounded-lg text-sm text-amber-700 border border-amber-100">
            <AlertCircle className="w-4 h-4" />
            <span>Needs Review</span>
          </div>
        )}
      </div>
    </div>
  );
}
