import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, ImagePlus, Plus, Sparkles, Trash2, Info } from 'lucide-react';
import { api } from '../api/client.js';
import { useDate } from '../context/DateContext.jsx';
import { compressImage } from '../utils/imageCompress.js';
import MobileShell from '../components/layout/MobileShell.jsx';

const MEAL_TYPES = ['breakfast', 'lunch', 'snack', 'dinner'];

const EMPTY_ITEM = () => ({
  name: '',
  grams: 100,
  calories: 0,
  protein: 0,
  carbs: 0,
  fats: 0,
  fiber: 0,
});

export default function AddMeal() {
  const { selectedDate } = useDate();
  const navigate = useNavigate();

  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  const [mealType, setMealType] = useState('lunch');
  const [note, setNote] = useState('');
  const [compressedBlob, setCompressedBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [items, setItems] = useState([]);
  const [confidence, setConfidence] = useState('manual');

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const blob = await compressImage(file);
      setCompressedBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err.message || 'Could not process image');
    }
  };

  const handleAnalyze = async () => {
    if (!compressedBlob) return;
    setError('');
    setAnalyzing(true);
    try {
      const res = await api.analyzeMeal(compressedBlob, { mealType, note });
      setItems(res.items || [EMPTY_ITEM()]);
      setConfidence(res.confidence || 'medium');
    } catch (err) {
      setError(err.message || 'AI analysis failed. You can enter items manually below.');
      if (items.length === 0) {
        setItems([EMPTY_ITEM()]);
        setConfidence('manual');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const updateItem = (idx, field, value) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async () => {
    const validItems = items.filter((i) => i.name.trim());
    if (validItems.length === 0) {
      setError('Add at least one food item with a name.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      let imageUrl = '';
      if (compressedBlob) {
        try {
          const uploaded = await api.uploadImage(compressedBlob);
          imageUrl = uploaded.imageUrl || '';
        } catch {
          // Allow saving meal even if Cloudinary is unavailable
        }
      }

      await api.createMeal({
        date: selectedDate,
        mealType,
        imageUrl,
        note,
        aiConfidence: confidence,
        items: validItems.map((i) => ({
          name: i.name.trim(),
          grams: Number(i.grams) || 0,
          calories: Number(i.calories) || 0,
          protein: Number(i.protein) || 0,
          carbs: Number(i.carbs) || 0,
          fats: Number(i.fats) || 0,
          fiber: Number(i.fiber) || 0,
        })),
      });

      navigate('/today', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to save meal');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MobileShell>
      <div className="px-5 pt-4 safe-top space-y-4 pb-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Log Meal</h1>
          <span className="text-xs text-zinc-400 tabular-nums">{selectedDate}</span>
        </div>

        {/* Meal Type Pills */}
        <div className="grid grid-cols-4 gap-2">
          {MEAL_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setMealType(type)}
              className={`min-h-[44px] rounded-xl text-xs font-semibold capitalize border transition ${
                mealType === type
                  ? 'bg-volt text-white border-volt'
                  : 'bg-card border-white/[0.08] text-zinc-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Photo Picker / Preview */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelected}
          className="hidden"
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelected}
          className="hidden"
        />

        {previewUrl ? (
          <div className="relative rounded-3xl overflow-hidden bg-card border border-white/[0.08]">
            <img src={previewUrl} alt="Meal preview" className="w-full h-52 object-cover" />
            {analyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-obsidian/75 backdrop-blur-sm flex flex-col items-center justify-center gap-2"
              >
                <Sparkles className="w-7 h-7 text-volt animate-pulse" />
                <span className="text-xs font-semibold text-volt">
                  Estimating Indian & gym portions...
                </span>
              </motion.div>
            )}
            <div className="p-3 flex gap-2">
              <button
                type="button"
                onClick={() => galleryRef.current?.click()}
                className="flex-1 min-h-[42px] rounded-xl bg-surface text-xs font-medium text-zinc-300"
              >
                Change Photo
              </button>
              <button
                type="button"
                disabled={analyzing}
                onClick={handleAnalyze}
                className="flex-1 min-h-[42px] rounded-xl bg-volt text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                {analyzing ? 'Analyzing...' : 'Analyze with AI'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="min-h-[92px] rounded-2xl bg-card border border-white/[0.08] flex flex-col items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <Camera className="w-6 h-6 text-volt" />
              <span className="text-xs font-semibold">Take Photo</span>
            </button>
            <button
              type="button"
              onClick={() => galleryRef.current?.click()}
              className="min-h-[92px] rounded-2xl bg-card border border-white/[0.08] flex flex-col items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <ImagePlus className="w-6 h-6 text-protein" />
              <span className="text-xs font-semibold">Choose Gallery</span>
            </button>
          </div>
        )}

        {/* Portion Note */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">
            Optional portion note (helps AI accuracy)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. 2 phulkas with ghee, 1 bowl dal, 150g paneer"
            className="w-full min-h-[46px] px-4 rounded-xl bg-surface border border-white/[0.08] text-sm focus:outline-none focus:border-volt"
          />
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
            {error}
          </div>
        )}

        {/* AI Disclaimer & Confidence */}
        {items.length > 0 && confidence !== 'manual' && (
          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-surface border border-white/[0.07] text-xs text-zinc-300">
            <Info className="w-4 h-4 text-volt shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold capitalize">Confidence: {confidence}.</span> Photo
              estimates can vary by 20–30%. Review and edit values below before saving.
            </div>
          </div>
        )}

        {/* Editable Items */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm">Food Items</h2>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, EMPTY_ITEM()])}
              className="text-xs font-semibold text-volt flex items-center gap-1 min-h-[36px] px-2"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </div>

          {items.length === 0 ? (
            <button
              type="button"
              onClick={() => setItems([EMPTY_ITEM()])}
              className="w-full min-h-[52px] rounded-2xl bg-card border border-dashed border-white/15 text-xs font-semibold text-zinc-300"
            >
              No photo? Tap here for Manual Entry
            </button>
          ) : (
            items.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-card border border-white/[0.08] space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(idx, 'name', e.target.value)}
                    placeholder="Food name (e.g. Dal Tadka)"
                    className="flex-1 min-h-[42px] px-3 rounded-xl bg-surface border border-white/[0.08] text-sm font-medium focus:outline-none focus:border-volt"
                  />
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove item"
                    className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-zinc-400 hover:text-danger"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    ['grams', 'Grams'],
                    ['calories', 'Calories'],
                    ['protein', 'Protein (g)'],
                    ['carbs', 'Carbs (g)'],
                    ['fats', 'Fats (g)'],
                    ['fiber', 'Fiber (g)'],
                  ].map(([field, label]) => (
                    <div key={field}>
                      <label className="block text-[10px] text-zinc-500 mb-1">{label}</label>
                      <input
                        type="number"
                        inputMode="decimal"
                        value={item[field]}
                        onChange={(e) => updateItem(idx, field, e.target.value)}
                        className="w-full min-h-[40px] px-2.5 rounded-lg bg-surface border border-white/[0.08] text-xs font-semibold tabular-nums focus:outline-none focus:border-volt"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="w-full min-h-[52px] rounded-2xl bg-volt text-white font-display font-bold text-base active:scale-[0.98] transition-transform disabled:opacity-60"
          >
            {saving ? 'Saving Meal...' : 'Confirm & Save Meal'}
          </button>
        )}
      </div>
    </MobileShell>
  );
}
