import { Tag } from "lucide-react";

interface Item {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  category: {
    name: string;
    icon: string;
    color: string;
  } | null;
}

interface ItemTableProps {
  items: Item[];
}

export default function ItemTable({ items = [] }: ItemTableProps) {
  if (items.length === 0) {
    return <div className="text-gray-500 py-8 text-center bg-gray-50 rounded-2xl">No items found.</div>;
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <table className="w-full text-left bg-white border-collapse">
        <thead>
          <tr className="bg-gray-50/80 text-gray-500 text-xs uppercase tracking-wider">
            <th className="px-6 py-4 font-semibold">Item</th>
            <th className="px-6 py-4 font-semibold">Category</th>
            <th className="px-6 py-4 font-semibold text-right">Qty</th>
            <th className="px-6 py-4 font-semibold text-right">Price</th>
            <th className="px-6 py-4 font-semibold text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((item, idx) => (
            <tr 
              key={item.id || idx}
              className="hover:bg-indigo-50/30 transition-colors duration-200"
            >
              <td className="px-6 py-4 font-medium text-gray-800">{item.name}</td>
              <td className="px-6 py-4">
                {item.category ? (
                  <span 
                    className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                    style={{ 
                      backgroundColor: `${item.category.color}20`,
                      color: item.category.name === 'อื่นๆ' ? '#4B5563' : undefined
                    }}
                  >
                    <span className="mr-1.5">{item.category.icon}</span>
                    <span style={{ 
                      color: item.category.name !== 'อื่นๆ' ? typeof item.category.color === 'string' && item.category.color.startsWith('#') ? item.category.color.replace('F', 'D') : 'inherit' : 'inherit'
                    }}>{item.category.name}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center text-gray-400 text-xs">
                    <Tag className="w-3 h-3 mr-1" /> Uncategorized
                  </span>
                )}
              </td>
              <td className="px-6 py-4 text-right text-gray-600">{item.quantity}</td>
              <td className="px-6 py-4 text-right text-gray-600">{item.unit_price?.toFixed(2)}</td>
              <td className="px-6 py-4 text-right font-medium text-gray-800">{item.total_price?.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
