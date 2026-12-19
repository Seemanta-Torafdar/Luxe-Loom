import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { calculateImportBreakdown, formatBdt, formatCny } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';

export function AdminProductsPage() {
  const { products, currency, togglePublishProduct, deleteProduct, updateProduct } = useStore();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.categoryName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Catalog Management
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Products ({products.length})
          </h1>
        </div>
        <Button asChild>
          <Link to="/admin/products/add">
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-borderGray bg-white p-4 shadow-card flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal/45" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU, or category..."
            className="pl-10"
          />
        </div>
        <span className="text-xs text-charcoal/60">
          Showing {filtered.length} of {products.length} listings
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-borderGray bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="border-b border-borderGray bg-ivory/80 text-xs uppercase text-forest/80">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">China / BDT</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Published</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderGray/70">
              {filtered.map((p) => {
                const breakdown = calculateImportBreakdown({
                  chinaPriceCny: p.chinaPriceCny,
                  exchangeRate: currency.cnyToBdtRate,
                  shippingBdt: p.shippingBdt,
                  serviceChargeBdt: p.serviceChargeBdt,
                });
                return (
                  <tr key={p.id} className="hover:bg-ivory/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]}
                          alt={p.name}
                          className="h-11 w-11 rounded-xl object-cover border border-borderGray shrink-0"
                        />
                        <div className="min-w-0 max-w-[230px]">
                          <p className="truncate font-bold text-forest">{p.name}</p>
                          <p className="text-xs text-charcoal/55 font-mono">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Badge variant="ivory">{p.categoryName}</Badge>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap tabular-nums">
                      <p className="font-bold text-emeraldBrand">{formatBdt(breakdown.unitTotalBdt)}</p>
                      <p className="text-xs text-charcoal/55">{formatCny(p.chinaPriceCny)}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <input
                        type="number"
                        min="0"
                        value={p.stock}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          updateProduct(p.id, {
                            stock: val,
                            availability: val === 0 ? 'Out of Stock' : val <= 5 ? 'Low Stock' : 'In Stock',
                          });
                        }}
                        className="w-16 rounded-lg border border-borderGray px-2 py-1 text-xs font-semibold tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <Switch
                        checked={p.isPublished}
                        onCheckedChange={() => {
                          togglePublishProduct(p.id);
                          showToast({
                            title: p.isPublished ? 'Product Unpublished' : 'Product Published',
                            description: p.name,
                            type: 'info',
                          });
                        }}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/products/${p.id}`}
                          className="rounded-lg p-2 text-charcoal/65 hover:bg-softGray hover:text-emeraldBrand"
                          title="Preview on Storefront"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/admin/products/edit/${p.id}`}
                          className="rounded-lg p-2 text-charcoal/65 hover:bg-softGray hover:text-forest"
                          title="Edit Product"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg p-2 text-charcoal/65 hover:bg-red-50 hover:text-red-600"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Product?"
        description={`Are you sure you want to remove “${deleteTarget?.name}” from the catalog?`}
        confirmLabel="Delete Product"
        onConfirm={() => {
          if (deleteTarget) {
            deleteProduct(deleteTarget.id);
            showToast({
              title: 'Product Deleted',
              description: deleteTarget.name,
              type: 'warning',
            });
          }
        }}
      />
    </div>
  );
}
