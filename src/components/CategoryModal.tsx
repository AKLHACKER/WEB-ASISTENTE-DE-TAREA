import React, { useState, useEffect } from 'react';
import { X, Check, Trash2, FolderKanban } from 'lucide-react';
import { Category } from '../types';
import {
  AVAILABLE_COLORS,
  AVAILABLE_ICONS,
  renderCategoryIcon,
  COLOR_CONFIG,
} from '../utils/themeAndIcons';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: Category) => void;
  onDelete?: (categoryId: string) => void;
  initialCategory?: Category | null;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialCategory,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('indigo');
  const [icon, setIcon] = useState('FolderKanban');

  useEffect(() => {
    if (initialCategory) {
      setName(initialCategory.name);
      setDescription(initialCategory.description || '');
      setColor(initialCategory.color || 'indigo');
      setIcon(initialCategory.icon || 'FolderKanban');
    } else {
      setName('');
      setDescription('');
      setColor('indigo');
      setIcon('FolderKanban');
    }
  }, [initialCategory, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const categoryData: Category = {
      id: initialCategory?.id || 'cat-' + Date.now(),
      name: name.trim(),
      description: description.trim() || undefined,
      color,
      icon,
      isDefault: initialCategory?.isDefault,
    };

    onSave(categoryData);
    onClose();
  };

  const currentColorStyle = COLOR_CONFIG[color] || COLOR_CONFIG.indigo;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/40">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl ${currentColorStyle.bg} ${currentColorStyle.text}`}>
              {renderCategoryIcon(icon, 'w-5 h-5')}
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-100">
                {initialCategory ? 'Editar Categoría' : 'Nueva Categoría'}
              </h2>
              <p className="text-xs text-zinc-400">
                Organiza tus proyectos con colores e íconos distintivos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Name input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nombre de la Categoría <span className="text-rose-400">*</span>
            </label>
            <input
              id="category-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Finanzas, Proyectos Web, Salud"
              className="w-full bg-zinc-900 text-sm text-zinc-100 placeholder-zinc-500 px-3.5 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500 transition-all font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Descripción Corta
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Objetivos o enfoque de este grupo..."
              className="w-full bg-zinc-900 text-xs text-zinc-100 placeholder-zinc-500 px-3.5 py-2 rounded-xl border border-zinc-800 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              Color Distintivo
            </label>
            <div className="grid grid-cols-3 gap-2">
              {AVAILABLE_COLORS.map((c) => {
                const isSelected = color === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.id)}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-zinc-800 text-zinc-100 border-zinc-600 shadow-sm'
                        : 'bg-zinc-900/60 text-zinc-400 border-zinc-800/80 hover:bg-zinc-900 hover:text-zinc-200'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="truncate">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icon Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              Ícono Representativo
            </label>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800">
              {AVAILABLE_ICONS.map((ic) => {
                const isSelected = icon === ic;
                return (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIcon(ic)}
                    className={`p-2.5 rounded-xl flex items-center justify-center transition-all ${
                      isSelected
                        ? `${currentColorStyle.bg} ${currentColorStyle.text} border ${currentColorStyle.border} scale-110 shadow-sm`
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
                    }`}
                  >
                    {renderCategoryIcon(ic, 'w-4 h-4')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-3">
            {initialCategory && onDelete && !initialCategory.isDefault ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(initialCategory.id);
                  onClose();
                }}
                className="px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                id="category-modal-save-btn"
                type="submit"
                disabled={!name.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{initialCategory ? 'Guardar' : 'Crear'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
