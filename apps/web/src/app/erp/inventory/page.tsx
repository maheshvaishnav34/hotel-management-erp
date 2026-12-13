'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface ProductRow {
  name: string;
  sku: string;
  unit: string;
  quantity: number;
  minStock: number;
}

export default function ErpInventoryPage() {
  return (
    <ErpModuleView<ProductRow>
      title="Inventory & Purchase"
      description="Monitor stock levels, low-stock alerts, suppliers, and stock movements."
      endpoint="/erp/inventory"
      emptyMessage="No inventory products"
      columns={[
        { key: 'sku', header: 'SKU', render: (p) => <span className="font-mono text-lime-400">{p.sku}</span> },
        { key: 'name', header: 'Product', render: (p) => p.name },
        { key: 'stock', header: 'Stock', render: (p) => `${p.quantity} ${p.unit}` },
        { key: 'alert', header: 'Status', render: (p) => (p.quantity <= p.minStock ? 'LOW STOCK' : 'IN STOCK') },
      ]}
    />
  );
}
