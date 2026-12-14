import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, logout } from './store/authSlice';
import {
  addToCart,
  removeFromCart,
  selectCartCount,
  selectCartItems,
  selectCartTotals,
  updateQuantity,
} from './store/cartSlice';
import { clearLatestOrder, placeOrder } from './store/ordersSlice';
import {
  resetFilters,
  setCategory,
  setMaximumPrice,
  setMinimumRating,
  setSearch,
  setSort,
} from './store/preferencesSlice';
import {
  fetchProducts,
  productSelectors,
  selectFilteredProducts,
  selectProductById,
} from './store/productsSlice';

const money = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

function Icon({ children, className = '' }) {
  return <span aria-hidden="true" className={`icon ${className}`}>{children}</span>;
}

function Header({ onCart, onLogin, onOrders, page, setPage }) {
  const dispatch = useDispatch();
  const count = useSelector(selectCartCount);
  const user = useSelector((state) => state.auth.user);
  return (
    <>
      <div className="announcement">A little more thoughtful. A little less ordinary. <span>Complimentary shipping over $75</span></div>
      <header className="site-header">
        <button className="wordmark" onClick={() => setPage('shop')} aria-label="Form and Field home">
          <span className="mark">f.</span>
          <span>FORM <i>&</i> FIELD<small>GOODS FOR EVERYDAY</small></span>
        </button>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={page === 'shop' ? 'nav-active' : ''} onClick={() => setPage('shop')}>Shop all</button>
          <button onClick={() => setPage('shop')}>Our edit</button>
          <button onClick={() => setPage('shop')}>The journal</button>
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <button className="account-link" onClick={onOrders}><Icon>↗</Icon> My orders</button>
              <button className="account-link" onClick={() => { dispatch(logout()); setPage('shop'); }}><Icon>◉</Icon> Sign out</button>
            </>
          ) : <button className="icon-button account-button" onClick={onLogin} aria-label="Sign in"><Icon>♙</Icon></button>}
          <button className="bag-button" onClick={onCart} aria-label={`Open bag, ${count} items`}>
            <Icon>♧</Icon><span>Bag</span><b>{count}</b>
          </button>
        </div>
      </header>
    </>
  );
}

function ProductCard({ product, onOpen, onAdd }) {
  return (
    <article className="product-card">
      <div className="product-image">
        <button className="image-open" onClick={() => onOpen(product.id)} aria-label={`View ${product.title}`}>
          <img src={product.image} alt={product.title} loading="lazy" />
          <span className="image-tag">CONSIDERED DESIGN</span>
        </button>
        <button className="quick-add" onClick={() => onAdd(product)} aria-label={`Add ${product.title} to bag`}>+</button>
      </div>
      <div className="product-meta"><span>{product.category}</span><span>★ {product.rating?.rate || '—'}</span></div>
      <button className="product-title" onClick={() => onOpen(product.id)}>{product.title}</button>
      <div className="product-price">{money(product.price)}</div>
    </article>
  );
}

function ProductDetail({ product, onClose, onAdd }) {
  if (!product) return null;
  return (
    <div className="overlay" onMouseDown={onClose}>
      <section className="detail-modal" role="dialog" aria-modal="true" aria-label={product.title} onMouseDown={(event) => event.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Close product details">×</button>
        <div className="detail-image"><img src={product.image} alt={product.title} /></div>
        <div className="detail-copy">
          <span className="eyebrow">{product.category} · ★ {product.rating?.rate} ({product.rating?.count} reviews)</span>
          <h2>{product.title}</h2>
          <div className="detail-price">{money(product.price)}</div>
          <p>{product.description}</p>
          <button className="button button-dark full-button" onClick={() => { onAdd(product); onClose(); }}>Add to bag — {money(product.price)}</button>
          <div className="detail-note">Thoughtfully selected. Made to be lived with.</div>
        </div>
      </section>
    </div>
  );
}

function CartDrawer({ open, onClose, onCheckout }) {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const count = useSelector(selectCartCount);
  if (!open) return null;
  return (
    <div className="overlay drawer-overlay" onMouseDown={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping bag" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-heading"><div><span className="eyebrow">YOUR LITTLE COLLECTION</span><h2>Your bag <small>({count})</small></h2></div><button className="close-button" onClick={onClose} aria-label="Close bag">×</button></div>
        {items.length === 0 ? (
          <div className="empty-cart"><span className="empty-illustration">◌</span><h3>Nothing in your bag. Yet.</h3><p>Good things take time to find. Start with our considered collection.</p><button className="button button-dark" onClick={onClose}>Explore the collection</button></div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => <div className="cart-item" key={item.id}>
                <img src={item.image} alt="" />
                <div className="cart-item-copy"><span>{item.category}</span><h3>{item.title}</h3><b>{money(item.price)}</b>
                  <div className="quantity-control"><button aria-label={`Decrease ${item.title} quantity`} onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}>−</button><span>{item.quantity}</span><button aria-label={`Increase ${item.title} quantity`} onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}>+</button><button className="remove-link" onClick={() => dispatch(removeFromCart(item.id))}>Remove</button></div>
                </div>
              </div>)}
            </div>
            <div className="cart-summary">
              <div><span>Subtotal</span><b>{money(totals.subtotal)}</b></div>
              {totals.discount > 0 && <div className="discount-line"><span>Considered collection savings (10%)</span><b>−{money(totals.discount)}</b></div>}
              <div><span>Estimated tax</span><b>{money(totals.tax)}</b></div>
              <div className="cart-total"><span>Total</span><b>{money(totals.total)}</b></div>
              <p>Shipping calculated at checkout.</p>
              <button className="button button-dark full-button" onClick={onCheckout}>Continue to checkout <span>→</span></button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function AuthModal({ open, onClose }) {
  const dispatch = useDispatch();
  const { status, error, user } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('demo@formandfield.com');
  const [password, setPassword] = useState('shop123');
  useEffect(() => { if (user && open) onClose(); }, [user, open, onClose]);
  if (!open) return null;
  const submit = (event) => {
    event.preventDefault();
    dispatch(login({ email, password }));
  };
  return (
    <div className="overlay" onMouseDown={onClose}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="signin-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Close sign in">×</button>
        <span className="eyebrow">WELCOME BACK</span><h2 id="signin-title">Make yourself at home.</h2>
        <p>Sign in to check out and keep track of the good things on their way.</p>
        <form onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-dark full-button" disabled={status === 'loading'}>{status === 'loading' ? 'Signing you in…' : 'Sign in'}</button>
        </form>
        <div className="demo-hint">Demo account · demo@formandfield.com / shop123</div>
      </section>
    </div>
  );
}

function OrdersPage({ onShop }) {
  const orders = useSelector((state) => state.orders.history);
  return (
    <main className="orders-page">
      <span className="eyebrow">A LITTLE HISTORY</span><h1>Your orders</h1>
      <p className="page-intro">Every good thing, all in one place.</p>
      {orders.length === 0 ? <div className="orders-empty"><span className="empty-illustration">◌</span><h3>Your story starts here.</h3><p>Once you've found something you love, your orders will live here.</p><button className="button button-dark" onClick={onShop}>Find your something</button></div> :
        <div className="order-list">{orders.map((order) => <article className="order-card" key={order.id}>
          <div className="order-topline"><div><span className="eyebrow">ORDER {order.id}</span><p>{new Date(order.placedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p></div><b>{money(order.totals.total)}</b></div>
          <div className="order-products">{order.items.map((item) => <div key={item.id}><img src={item.image} alt="" /><span>{item.title}<small>Qty {item.quantity}</small></span></div>)}</div>
          <span className="order-status"><i /> Confirmed and being prepared</span>
        </article>)}</div>}
    </main>
  );
}

function App() {
  const dispatch = useDispatch();
  const [page, setPage] = useState('shop');
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [detailId, setDetailId] = useState(null);
  const [checkout, setCheckout] = useState(false);
  const { status, error } = useSelector((state) => state.products);
  const products = useSelector(selectFilteredProducts);
  const allProducts = useSelector(productSelectors.selectAll);
  const filters = useSelector((state) => state.preferences);
  const authUser = useSelector((state) => state.auth.user);
  const orderState = useSelector((state) => state.orders);
  const cartTotals = useSelector(selectCartTotals);
  const detailProduct = useSelector((state) => selectProductById(state, detailId));
  const categories = useMemo(() => [...new Set(allProducts.map((item) => item.category))], [allProducts]);
  useEffect(() => { dispatch(fetchProducts()); }, [dispatch]);
  useEffect(() => {
    if (orderState.latestOrder) {
      setCartOpen(false);
    }
  }, [orderState.latestOrder]);

  const openCheckout = () => {
    if (!authUser) {
      setCartOpen(false);
      setAuthOpen(true);
      return;
    }
    setCheckout(true);
  };
  const submitOrder = () => dispatch(placeOrder());

  return (
    <div className="app-shell">
      <Header onCart={() => setCartOpen(true)} onLogin={() => setAuthOpen(true)} onOrders={() => setPage('orders')} page={page} setPage={setPage} />
      {page === 'orders' ? <OrdersPage onShop={() => setPage('shop')} /> : <>
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dash" /> THE EVERYDAY EDIT — NO. 04</div>
            <h1>Good things.<br /><em>Well chosen.</em></h1>
            <p>A considered collection of useful, beautiful things. Made to find a place in your everyday.</p>
            <button className="text-link" onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}>Explore the collection <span>↘</span></button>
            <div className="hero-caption"><span>01 — 04</span><span>OBJECTS FOR A LIFE WELL LIVED</span></div>
          </div>
          <div className="hero-art" role="img" aria-label="Sunlit still life of carefully chosen everyday objects"><div className="sun-disc" /><div className="art-shelf" /><div className="art-vase vase-one" /><div className="art-vase vase-two" /><div className="art-book" /><div className="art-stem">✳</div><div className="art-note">A QUIETER KIND<br />OF BEAUTIFUL</div><span className="art-number">STUDY 04 / 2025</span></div>
        </section>

        <section className="promise-strip"><div><span>✳</span> Considered, not crowded</div><div><span>⌁</span> Made to be lived with</div><div><span>○</span> A lighter footprint</div><div><span>↗</span> Free shipping over $75</div></section>

        <main className="collection" id="collection">
          <div className="collection-heading"><div><span className="eyebrow">THE GOOD STUFF</span><h2>Find your <em>something.</em></h2><p>Useful things with a little more thought behind them.</p></div><span className="collection-index">CURATED FOR THE EVERYDAY <b>✳</b></span></div>
          <div className="filter-toolbar">
            <div className="category-list"><button className={filters.category === 'all' ? 'category-active' : ''} onClick={() => dispatch(setCategory('all'))}>Everything <span>{allProducts.length || ''}</span></button>{categories.map((category) => <button key={category} className={filters.category === category ? 'category-active' : ''} onClick={() => dispatch(setCategory(category))}>{category}</button>)}</div>
            <div className="filter-controls">
              <label className="search-box"><Icon>⌕</Icon><input aria-label="Search products" placeholder="Find something…" value={filters.search} onChange={(event) => dispatch(setSearch(event.target.value))} /><kbd>⌘ K</kbd></label>
              <label className="sort-control"><span>Sort:</span><select aria-label="Sort products" value={filters.sort} onChange={(event) => dispatch(setSort(event.target.value))}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label>
            </div>
          </div>
          <div className="extra-filters">
            <label>Min. rating <select aria-label="Minimum rating" value={filters.minimumRating} onChange={(event) => dispatch(setMinimumRating(Number(event.target.value)))}><option value="0">Any rating</option><option value="3">3+ stars</option><option value="4">4+ stars</option></select></label>
            <label>Max. price <select aria-label="Maximum price" value={filters.maximumPrice} onChange={(event) => dispatch(setMaximumPrice(Number(event.target.value)))}><option value="1000">Any price</option><option value="25">Under $25</option><option value="50">Under $50</option><option value="100">Under $100</option></select></label>
            {(filters.search || filters.category !== 'all' || filters.minimumRating || filters.maximumPrice !== 1000) && <button className="reset-link" onClick={() => dispatch(resetFilters())}>Clear filters ×</button>}
            <span className="results-count">{products.length} thoughtfully found</span>
          </div>
          {status === 'loading' && allProducts.length === 0 ? <div className="product-grid">{Array.from({ length: 8 }, (_, index) => <div className="skeleton-card" key={index}><div /><span /><span /></div>)}</div> :
          status === 'failed' && allProducts.length === 0 ? <div className="state-message"><span className="state-icon">⌁</span><h3>We lost the thread.</h3><p>{error}</p><button className="button button-dark" onClick={() => dispatch(fetchProducts())}>Try again</button></div> :
          products.length === 0 ? <div className="state-message"><span className="state-icon">◌</span><h3>Nothing quite like that (yet).</h3><p>Try a different search or clear a filter to find your something.</p><button className="button button-outline" onClick={() => dispatch(resetFilters())}>Clear filters</button></div> :
          <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} onOpen={setDetailId} onAdd={(item) => dispatch(addToCart(item))} />)}</div>}
          {status === 'failed' && allProducts.length > 0 && <p className="inline-error" role="alert">We couldn't refresh the collection. Showing your last loaded products. <button onClick={() => dispatch(fetchProducts())}>Try again</button></p>}
        </main>
        <section className="closing-note"><span className="eyebrow">A NOTE FROM US</span><p>“Buy less, choose well, make it last.”</p><span>— VIVIENNE WESTWOOD, AND A PRETTY GOOD WAY TO LIVE</span></section>
      </>}
      <footer className="site-footer"><span className="footer-mark">f.</span><div><b>FORM & FIELD</b><span>Good things, well chosen.</span></div><span>© 2025 Form & Field · Made for everyday living</span><a href="#collection">Back to the good stuff ↑</a></footer>

      <ProductDetail product={detailProduct} onClose={() => setDetailId(null)} onAdd={(product) => dispatch(addToCart(product))} />
      <CartDrawer open={cartOpen} onClose={() => { setCartOpen(false); setCheckout(false); }} onCheckout={openCheckout} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      {checkout && <div className="overlay" onMouseDown={() => setCheckout(false)}><section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="close-button" onClick={() => setCheckout(false)} aria-label="Close checkout">×</button>
        {orderState.latestOrder ? <><span className="success-check">✓</span><span className="eyebrow">IT'S OFFICIAL</span><h2 id="checkout-title">Good things are on their way.</h2><p>Order {orderState.latestOrder.id} is confirmed. We'll take it from here.</p><button className="button button-dark full-button" onClick={() => { dispatch(clearLatestOrder()); setCheckout(false); setPage('orders'); }}>View your orders</button></> :
        <><span className="eyebrow">ONE LAST THING</span><h2 id="checkout-title">Ready when you are.</h2><p>You're checking out as <b>{authUser?.name}</b>. Your collection is packed with care.</p><div className="checkout-total"><span>Order total (incl. estimated tax)</span><b>{money(cartTotals.total)}</b></div>{orderState.error && <div className="form-error" role="alert">{orderState.error}</div>}<button className="button button-dark full-button" onClick={submitOrder} disabled={orderState.status === 'loading'}>{orderState.status === 'loading' ? 'Preparing your order…' : 'Place my order'} <span>→</span></button><span className="checkout-secure">No payment required — this is a demo checkout.</span></>}
      </section></div>}
      {orderState.latestOrder && !checkout && <div className="toast-success" role="status"><span>✓</span> Order {orderState.latestOrder.id} confirmed <button onClick={() => { setPage('orders'); dispatch(clearLatestOrder()); }}>View order</button><button aria-label="Dismiss confirmation" onClick={() => dispatch(clearLatestOrder())}>×</button></div>}
    </div>
  );
}

export default App;
