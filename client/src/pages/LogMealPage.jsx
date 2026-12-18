import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Plus, Sparkles, Trash2, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSelectedDate } from '../context/DateContext.jsx';
import { analyzeMealPhotoApi, saveMealApi, uploadMealImage } from '../services/api.js';

const EMPTY_ITEM = {
  name: '',
  grams: 100,
  calories: 0,
  protein: 0,
  fiber: 0,
  carbs: 0,
  fats: 0,
};

export default function LogMealPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { user } = useAuth();
  const { selectedDate } = useSelectedDate();

  const [title, setTitle] = useState('Home Meal');
  const [note, setNote] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [items, setItems] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const handleAnalyze = async () => {
    if (!photoFile) {
      setError('Please take or choose a meal photo first.');
      return;
    }
    setAnalyzing(true);
    setError('');
    try {
      const data = await analyzeMealPhotoApi(photoFile, note);
      setItems(data.items?.length ? data.items : [{ ...EMPTY_ITEM }]);
    } catch (err) {
      setError(err.message || 'Failed to analyze meal photo');
    } finally {
      setAnalyzing(false);
    }
  };

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [field]: field === 'name' ? value : Number(value) || 0 }
          : item
      )
    );
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!items.length) {
      setError('Add or analyze at least one food item before saving.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      let photoUrl = null;
      if (photoFile && user) {
        photoUrl = await uploadMealImage(user.uid, selectedDate, photoFile);
      }

      await saveMealApi({
        date: selectedDate,
        title,
        note,
        photoUrl,
        items,
      });

      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to save meal');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h1 style={{ marginTop: 0, fontSize: '22px' }}>Log Meal ({selectedDate})</h1>

      <div className="card">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoSelect}
          style={{ display: 'none' }}
        />

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', marginBottom: '12px' }}
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera size={20} />
          {photoFile ? 'Retake / Change Photo' : 'Take Meal Photo'}
        </button>

        {previewUrl && (
          <img
            src={previewUrl}
            alt="Meal preview"
            style={{
              width: '100%',
              maxHeight: '220px',
              objectFit: 'cover',
              borderRadius: '12px',
              marginBottom: '12px',
            }}
          />
        )}

        <div style={{ marginBottom: '12px' }}>
          <label className="label" htmlFor="meal-title">Meal Name</label>
          <input
            id="meal-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Lunch, Post-workout"
          />
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label className="label" htmlFor="meal-note">Portion Note (optional)</label>
          <input
            id="meal-note"
            className="input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder='e.g., "2 rotis, 150g rice, 1 bowl dal"'
          />
        </div>

        <button
          type="button"
          className="btn"
          style={{ width: '100%' }}
          onClick={handleAnalyze}
          disabled={!photoFile || analyzing}
        >
          <Sparkles size={18} />
          {analyzing ? 'Analyzing with Gemini...' : 'Analyze Photo with AI'}
        </button>
      </div>

      {error && (
        <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0 10px' }}>
        <h2 style={{ margin: 0, fontSize: '17px' }}>Items ({items.length})</h2>
        <button
          type="button"
          className="btn"
          style={{ minHeight: 40, padding: '8px 12px', fontSize: '14px' }}
          onClick={() => setItems((prev) => [...prev, { ...EMPTY_ITEM }])}
        >
          <Plus size={16} />
          Add Item
        </button>
      </div>

      {items.map((item, idx) => (
        <div key={idx} className="card">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input
              className="input"
              value={item.name}
              onChange={(e) => updateItem(idx, 'name', e.target.value)}
              placeholder="Food name"
            />
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => removeItem(idx)}
              aria-label="Remove item"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <div>
              <label className="label">Grams</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={item.grams}
                onChange={(e) => updateItem(idx, 'grams', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Calories</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={item.calories}
                onChange={(e) => updateItem(idx, 'calories', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Protein (g)</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={item.protein}
                onChange={(e) => updateItem(idx, 'protein', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Fiber (g)</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={item.fiber}
                onChange={(e) => updateItem(idx, 'fiber', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Carbs (g)</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={item.carbs}
                onChange={(e) => updateItem(idx, 'carbs', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Fats (g)</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={item.fats}
                onChange={(e) => updateItem(idx, 'fats', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}

      {items.length > 0 && (
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          onClick={handleSave}
          disabled={saving}
        >
          <Check size={18} />
          {saving ? 'Saving Meal...' : 'Save Meal'}
        </button>
      )}
    </section>
  );
}
