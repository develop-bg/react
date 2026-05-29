import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container empty" style={{ minHeight: '52vh' }}>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 80, color: 'var(--brass-deep)' }}>404</div>
      <h2>Страницата не съществува</h2>
      <Link to="/" className="btn btn-brass" style={{ marginTop: 12 }}>Към началото</Link>
    </div>
  );
}
