import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { AdminLoginGate } from '../components/AdminLoginGate';
import { DishPhoto } from '../components/DishPhoto';
import { PRESET_DISH_PHOTOS } from '../data/seed';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useRestaurantData } from '../hooks/useRestaurantData';
import type { Category, MenuItem } from '../types/database';
import { formatFCFA } from '../utils/format';

interface ItemFormState {
  id?: string;
  name: string;
  category_id: string;
  description: string;
  price: string;
  photo_url: string;
  disponible: boolean;
}

export function AdminMenuPage() {
  const { isAuthenticated, login, logout } = useAdminAuth();
  const { state, repository } = useRestaurantData();
  const { categories, items, restaurant } = state;

  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [isItemModalOpen, setIsItemModalOpen] = useState<boolean>(false);
  const [itemForm, setItemForm] = useState<ItemFormState>(() => ({
    name: '',
    category_id: categories[0]?.id ?? '',
    description: '',
    price: '3500',
    photo_url: '',
    disponible: true,
  }));
  const [formError, setFormError] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  const filteredItems = useMemo(() => {
    const base =
      selectedCategoryFilter === 'all'
        ? items
        : items.filter((i) => i.category_id === selectedCategoryFilter);
    return [...base].sort((a, b) => a.sort_order - b.sort_order);
  }, [items, selectedCategoryFilter]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  if (!isAuthenticated) {
    return <AdminLoginGate onLogin={login} />;
  }

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    repository.upsertCategory({
      name: trimmed,
      sort_order: categories.length + 1,
    });
    setNewCategoryName('');
  };

  const handleSaveCategoryEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) return;
    repository.upsertCategory({
      id: editingCategory.id,
      name: editingCategory.name.trim(),
      sort_order: editingCategory.sort_order,
    });
    setEditingCategory(null);
  };

  const openCreateItem = () => {
    setFormError(null);
    setItemForm({
      name: '',
      category_id: sortedCategories[0]?.id ?? '',
      description: '',
      price: '3500',
      photo_url: '',
      disponible: true,
    });
    setIsItemModalOpen(true);
  };

  const openEditItem = (item: MenuItem) => {
    setFormError(null);
    setItemForm({
      id: item.id,
      name: item.name,
      category_id: item.category_id,
      description: item.description,
      price: String(item.price),
      photo_url: item.photo_url,
      disponible: item.disponible,
    });
    setIsItemModalOpen(true);
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Redimensionner proprement pour préserver le quota localStorage
        const maxWidth = 720;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setItemForm((prev) => ({ ...prev, photo_url: dataUrl }));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveItem = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number.parseInt(itemForm.price, 10);
    if (!itemForm.name.trim()) {
      setFormError('Le nom du plat est obligatoire.');
      return;
    }
    if (!itemForm.category_id) {
      setFormError('Veuillez sélectionner une catégorie.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('Veuillez saisir un prix valide en FCFA.');
      return;
    }

    repository.upsertItem({
      id: itemForm.id,
      name: itemForm.name.trim(),
      category_id: itemForm.category_id,
      description: itemForm.description.trim(),
      price: numericPrice,
      photo_url: itemForm.photo_url.trim(),
      disponible: itemForm.disponible,
      sort_order: itemForm.id
        ? items.find((i) => i.id === itemForm.id)?.sort_order ?? items.length + 1
        : items.length + 1,
    });

    setIsItemModalOpen(false);
  };

  return (
    <AdminLayout restaurantName={restaurant.name} onLogout={logout}>
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#2D271E] pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#F6F1E8] sm:text-3xl">
            Gestion de la Carte
          </h1>
          <p className="mt-1 text-sm text-[#B8AC97]">
            Modifiez vos plats, tarifs en FCFA et disponibilités. Chaque changement est visible
            immédiatement par les clients.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateItem}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#17140F] transition-colors hover:bg-[#DEC083] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span>Ajouter un plat</span>
        </button>
      </div>

      {/* Gestion des catégories */}
      <section className="mb-8 rounded-2xl border border-[#2D271E] bg-[#1C1812] p-5">
        <h2 className="font-serif text-xl font-semibold text-[#F6F1E8]">Catégories</h2>

        <div className="mt-4 flex flex-wrap gap-3">
          {sortedCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-2 rounded-xl border border-[#352E24] bg-[#231E17] px-3.5 py-2"
            >
              {editingCategory?.id === cat.id ? (
                <form onSubmit={handleSaveCategoryEdit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editingCategory.name}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, name: e.target.value })
                    }
                    className="min-h-[44px] w-36 rounded-lg border border-[#4A4032] bg-[#17140F] px-2.5 text-sm text-[#F6F1E8] focus:border-[#D4AF6A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-lg bg-[#D4AF6A] px-3 text-xs font-semibold text-[#17140F]"
                  >
                    Valider
                  </button>
                </form>
              ) : (
                <>
                  <span className="text-sm font-medium text-[#F6F1E8]">{cat.name}</span>
                  <button
                    type="button"
                    onClick={() => setEditingCategory(cat)}
                    aria-label={`Modifier la catégorie ${cat.name}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#BFB39F] hover:text-[#D4AF6A]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => repository.deleteCategory(cat.id)}
                    aria-label={`Supprimer la catégorie ${cat.name}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#BFB39F] hover:text-[#E57373]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddCategory} className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Nouvelle catégorie (ex : Grillades)"
            className="min-h-[44px] w-full max-w-xs rounded-xl border border-[#352E24] bg-[#17140F] px-4 text-sm text-[#F6F1E8] placeholder:text-[#786F60] focus:border-[#D4AF6A] focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl border border-[#473D2E] bg-[#252018] px-4 py-2 text-xs font-semibold text-[#F6F1E8] transition-colors hover:border-[#D4AF6A]"
          >
            Ajouter la catégorie
          </button>
        </form>
      </section>

      {/* Filtre par catégorie */}
      <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedCategoryFilter('all')}
          className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            selectedCategoryFilter === 'all'
              ? 'bg-[#D4AF6A] text-[#17140F]'
              : 'border border-[#352E24] bg-[#201C16] text-[#BFB39F] hover:text-[#F6F1E8]'
          }`}
        >
          Tous les plats ({items.length})
        </button>
        {sortedCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategoryFilter(cat.id)}
            className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              selectedCategoryFilter === cat.id
                ? 'bg-[#D4AF6A] text-[#17140F]'
                : 'border border-[#352E24] bg-[#201C16] text-[#BFB39F] hover:text-[#F6F1E8]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Liste des plats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => {
          const catName = categoryMap.get(item.category_id) ?? 'Autre';
          return (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#322B21] bg-[#201C16]"
            >
              <DishPhoto
                src={item.photo_url}
                alt={item.name}
                categoryLabel={catName}
                unavailable={!item.disponible}
                className="aspect-[4/3] w-full"
              />

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#D4AF6A]">
                    <span>{catName}</span>
                    <span className="font-semibold text-[#F6F1E8] tabular-nums">
                      {formatFCFA(item.price)}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-[#F6F1E8]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#B8AC97]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#2E271E] pt-4">
                  <button
                    type="button"
                    onClick={() => repository.toggleItemAvailability(item.id)}
                    className={`min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                      item.disponible
                        ? 'border border-[#3D3529] bg-[#17140F] text-[#F6F1E8] hover:border-[#D4AF6A]'
                        : 'bg-[#5A2626] text-[#FBE0E0] hover:bg-[#6E2F2F]'
                    }`}
                  >
                    {item.disponible ? 'Marquer épuisé' : 'Épuisé · Réactiver'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditItem(item)}
                      aria-label={`Modifier ${item.name}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#352E24] bg-[#17140F] text-[#E5DCCB] hover:border-[#D4AF6A]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => repository.deleteItem(item.id)}
                      aria-label={`Supprimer ${item.name}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#352E24] bg-[#17140F] text-[#E5DCCB] hover:border-[#B94A48] hover:text-[#F4A5A3]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modale Ajout / Modification de plat */}
      {isItemModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B08]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={itemForm.id ? 'Modifier un plat' : 'Ajouter un plat'}
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#383127] bg-[#201C16] p-6 text-[#F6F1E8]">
            <div className="mb-5 flex items-center justify-between border-b border-[#2F2920] pb-4">
              <h2 className="font-serif text-2xl font-semibold">
                {itemForm.id ? 'Modifier le plat' : 'Nouveau plat'}
              </h2>
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                aria-label="Fermer"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#352E24] bg-[#17140F] text-[#E5DCCB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#D8CEBC]">
                  Nom du plat
                </label>
                <input
                  type="text"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  placeholder="Ex : Yassa au poisson braisé"
                  className="min-h-[44px] w-full rounded-xl border border-[#383127] bg-[#17140F] px-4 text-sm text-[#F6F1E8] focus:border-[#D4AF6A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#D8CEBC]">
                    Catégorie
                  </label>
                  <select
                    value={itemForm.category_id}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, category_id: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#383127] bg-[#17140F] px-3 text-sm text-[#F6F1E8] focus:border-[#D4AF6A] focus:outline-none"
                  >
                    {sortedCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#D8CEBC]">
                    Prix (FCFA)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#383127] bg-[#17140F] px-4 text-sm text-[#F6F1E8] tabular-nums focus:border-[#D4AF6A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#D8CEBC]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={itemForm.description}
                  onChange={(e) =>
                    setItemForm({ ...itemForm, description: e.target.value })
                  }
                  placeholder="Ingrédients principaux, accompagnement, préparation…"
                  className="w-full rounded-xl border border-[#383127] bg-[#17140F] px-4 py-2.5 text-sm text-[#F6F1E8] focus:border-[#D4AF6A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#D8CEBC]">
                  Photographie (galerie maison, lien ou fichier)
                </label>
                <div className="mb-2 flex flex-wrap gap-2">
                  {PRESET_DISH_PHOTOS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setItemForm({ ...itemForm, photo_url: preset.url })
                      }
                      className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                        itemForm.photo_url === preset.url
                          ? 'border-[#D4AF6A] bg-[#2B241A] text-[#D4AF6A]'
                          : 'border-[#352E24] bg-[#17140F] text-[#BFB39F] hover:text-[#F6F1E8]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={itemForm.photo_url}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, photo_url: e.target.value })
                    }
                    placeholder="URL de photo ou laisser vide pour visuel éditorial"
                    className="min-h-[44px] flex-1 rounded-xl border border-[#383127] bg-[#17140F] px-4 text-xs text-[#F6F1E8] focus:border-[#D4AF6A] focus:outline-none"
                  />
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#453C2F] bg-[#252018] px-4 text-xs font-medium text-[#F6F1E8] hover:border-[#D4AF6A] whitespace-nowrap">
                    <Upload className="h-4 w-4" />
                    <span>Importer</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#352E24] bg-[#17140F] px-4 py-2">
                <input
                  type="checkbox"
                  checked={itemForm.disponible}
                  onChange={(e) =>
                    setItemForm({ ...itemForm, disponible: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#D4AF6A]"
                />
                <span className="text-sm text-[#F6F1E8]">
                  Plat disponible à la commande
                </span>
              </label>

              {formError && (
                <div className="rounded-xl border border-[#9B3B3B] bg-[#361A1A] px-4 py-3 text-xs text-[#F8D0D0]">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-[#2F2920] pt-4">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="min-h-[46px] rounded-xl border border-[#383127] px-5 py-2.5 text-sm font-medium text-[#D8CEBC]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="min-h-[46px] rounded-xl bg-[#D4AF6A] px-6 py-2.5 text-sm font-semibold text-[#17140F] hover:bg-[#DEC083]"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
