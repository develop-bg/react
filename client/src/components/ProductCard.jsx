import { Link } from 'react-router-dom';
import { money } from '../api.js';
import Img from './Img.jsx';

const CAT_NAMES = {
  'mebeli-za-banya': 'Мебели за баня',
  'mivki': 'Мивки',
  'smesiteli': 'Смесители',
  'vani-i-dushove': 'Вани и душове',
  'aksesoari': 'Аксесоари'
};

export default function ProductCard({ product }) {
  const img = (product.images && product.images[0]) || '';
  const onSale = product.oldPrice && product.oldPrice > product.price;

  return (
    <Link to={`/produkt/${product.slug}`} className="card">
      <div className="card-media">
        {onSale && <span className="badge badge-sale">Промоция</span>}
        {!product.inStock && <span className="badge">Изчерпан</span>}
        <Img src={img} alt={product.name} />
      </div>
      <div className="card-body">
        <div className="card-cat">{CAT_NAMES[product.categorySlug] || ''}</div>
        <div className="card-title">{product.name}</div>
        <div className="card-foot">
          <div>
            {onSale && <span className="price-old">{money(product.oldPrice)}</span>}
            <span className="price">{money(product.price)}</span>
          </div>
          <span className="link-brass">Виж</span>
        </div>
      </div>
    </Link>
  );
}
