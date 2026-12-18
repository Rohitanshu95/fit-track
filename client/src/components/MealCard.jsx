export default function MealCard({ meal }) {
  return (
    <article
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '12px',
        padding: '12px',
        marginBottom: '12px',
      }}
    >
      <div style={{ fontWeight: 600 }}>{meal?.title || 'Meal'}</div>
      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
        {meal?.calories ?? 0} kcal • {meal?.protein ?? 0}g protein • {meal?.fiber ?? 0}g fiber
      </div>
    </article>
  );
}
