import { Trash2 } from 'lucide-react';

export default function MealCard({ meal, onDelete }) {
  const totals = meal?.totals || {};

  return (
    <article className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '16px' }}>{meal?.title || 'Meal'}</div>
          {meal?.note && (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Note: {meal.note}
            </div>
          )}
          <div style={{ fontSize: '13px', color: 'var(--accent)', marginTop: '6px', fontWeight: 600 }}>
            {totals.calories ?? 0} kcal • {totals.protein ?? 0}g P • {totals.fiber ?? 0}g F
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Carbs: {totals.carbs ?? 0}g • Fats: {totals.fats ?? 0}g
          </div>
        </div>

        {meal?.photoUrl && (
          <img
            src={meal.photoUrl}
            alt={meal.title || 'Meal photo'}
            style={{
              width: 64,
              height: 64,
              objectFit: 'cover',
              borderRadius: '10px',
              flexShrink: 0,
            }}
          />
        )}

        {onDelete && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDelete(meal.id)}
            aria-label="Delete meal"
            style={{ minHeight: 40, padding: '8px 10px' }}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {Array.isArray(meal?.items) && meal.items.length > 0 && (
        <ul style={{ margin: '10px 0 0', paddingLeft: '18px', fontSize: '13px', color: 'var(--text-muted)' }}>
          {meal.items.map((item, idx) => (
            <li key={`${item.name}-${idx}`}>
              {item.name} ({item.grams}g) — {item.calories} kcal, {item.protein}g P
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
