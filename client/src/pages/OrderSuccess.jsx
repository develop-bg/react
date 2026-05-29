import { Link, useParams } from 'react-router-dom';

export default function OrderSuccess() {
  const { number } = useParams();
  return (
    <div className="container empty" style={{ maxWidth: 620, margin: '0 auto' }}>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 60, color: 'var(--brass-deep)', marginBottom: 10 }}>✓</div>
      <h2>Благодарим за поръчката!</h2>
      <p style={{ color: 'var(--ink-soft)', marginBottom: 6 }}>
        Вашата поръчка <strong>№ {number}</strong> е приета успешно.
      </p>
      <p style={{ color: 'var(--ink-soft)', marginBottom: 28 }}>
        Ще се свържем с вас по телефона за потвърждение на детайлите по доставката.
      </p>
      <Link to="/magazin" className="btn btn-brass">Продължи пазаруването</Link>
    </div>
  );
}
