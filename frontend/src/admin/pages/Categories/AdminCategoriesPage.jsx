import { useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { useStore, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/common/Modal';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';

export function AdminCategoriesPage() {
  const { categories, addCategory, updateCategory, deleteCategory } = useStore();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '/images/silk-scarf.jpg',
    subcategoriesText: '',
  });

  const openAdd = () => {
    setEditingCat(null);
    setForm({
      name: '',
      description: '',
      image: '/images/silk-scarf.jpg',
      subcategoriesText: '',
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      subcategoriesText: (cat.subcategories || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const subcategories = form.subcategoriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingCat) {
      updateCategory(editingCat.id, {
        name: form.name,
        description: form.description,
        image: form.image,
        subcategories,
      });
      showToast({ title: 'Category Updated', description: form.name, type: 'success' });
    } else {
      addCategory({
        name: form.name,
        description: form.description,
        image: form.image,
        subcategories,
      });
      showToast({ title: 'Category Created', description: form.name, type: 'success' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Taxonomy & Subcategories
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Categories ({categories.length})
          </h1>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="overflow-hidden rounded-2xl border border-borderGray bg-white shadow-card flex flex-col justify-between"
          >
            <div>
              <div className="h-40 overflow-hidden bg-ivory">
                <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
              </div>
              <div className="p-5 space-y-2">
                <h3 className="text-lg font-bold text-forest">{cat.name}</h3>
                <p className="text-xs text-charcoal/70 line-clamp-2">{cat.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {(cat.subcategories || []).map((sub) => (
                    <span
                      key={sub}
                      className="rounded-full bg-ivory border border-borderGray px-2.5 py-0.5 text-[11px] font-medium text-forest"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-borderGray px-5 py-3 bg-ivory/40">
              <Button size="sm" variant="outline" onClick={() => openEdit(cat)}>
                <Edit className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-red-600 hover:bg-red-50"
                onClick={() => setDeleteTarget(cat)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingCat ? `Edit Category: ${editingCat.name}` : 'Add Category'}
      >
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label>Category Name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Silk & Apparel"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Category Image URL</Label>
            <Input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="/images/silk-scarf.jpg"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Subcategories (comma-separated)</Label>
            <Input
              value={form.subcategoriesText}
              onChange={(e) => setForm({ ...form, subcategoriesText: e.target.value })}
              placeholder="Scarves, Linen Blazers, Evening Shawls"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full">
            {editingCat ? 'Update Category' : 'Create Category'}
          </Button>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Category?"
        description={`Remove “${deleteTarget?.name}” from category navigation?`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) {
            deleteCategory(deleteTarget.id);
            showToast({ title: 'Category Removed', description: deleteTarget.name, type: 'warning' });
          }
        }}
      />
    </div>
  );
}
