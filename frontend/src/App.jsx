
import React, { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  Coffee,
  Menu as MenuIcon,
  X,
  ShoppingBag,
  ArrowUpRight,
  MapPin,
  Clock,
  Phone,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  Leaf,
  Heart,
  ChevronRight
} from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api'

const photos = {
  hero: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=2000&q=85',
  cafe: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=85',
  brunch: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85',
  coffee: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85',
  pastry: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85',
  interior: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=85',
}

const seedMenu = [
  { id: 1, name: 'Velvet Cappuccino', category: 'Coffee', description: 'Double espresso, silky steamed milk and a soft cocoa finish.', price: 160, image: 'https://images.unsplash.com/photo-1534778101976-628467b9f9f4?auto=format&fit=crop&w=800&q=80', featured: true },
  { id: 2, name: 'Iced Caramel Latte', category: 'Cold Beverages', description: 'Chilled espresso, creamy milk and house caramel.', price: 190, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80', featured: true },
  { id: 3, name: 'Garden Pesto Pizza', category: 'Pizza', description: 'Basil pesto, roasted vegetables and mozzarella.', price: 340, image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=800&q=80', featured: true },
  { id: 4, name: 'Truffle Mushroom Pasta', category: 'Pasta', description: 'Creamy mushroom sauce, herbs and parmesan.', price: 320, image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80', featured: false },
  { id: 5, name: 'Classic Club Sandwich', category: 'Sandwiches', description: 'Toasted sourdough, crisp greens and our signature sauce.', price: 240, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80', featured: false },
  { id: 6, name: 'Chocolate Fudge Cake', category: 'Desserts', description: 'Deep chocolate layers with a smooth ganache.', price: 180, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80', featured: true },
  { id: 7, name: 'Masala Chai', category: 'Tea', description: 'A comforting blend of black tea and warming spices.', price: 90, image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=80', featured: false },
  { id: 8, name: 'Berry Mint Cooler', category: 'Mocktails', description: 'Fresh berries, mint, citrus and sparkling fizz.', price: 170, image: 'https://images.unsplash.com/photo-1513558161293-cd5f6e6c5b8f?auto=format&fit=crop&w=800&q=80', featured: false },
  { id: 9, name: 'Good Times Burger', category: 'Burgers', description: 'Juicy patty, house pickles and a toasted brioche bun.', price: 290, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', featured: false },
  { id: 10, name: 'Loaded Nachos', category: 'Snacks', description: 'Crunchy nachos with salsa, cheese and jalapeños.', price: 210, image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=800&q=80', featured: false }
]

const money = n => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
}).format(n)

function App() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('gt-cart') || '[]'))
  const [menu, setMenu] = useState(seedMenu)
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem('gt-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    fetch(`${API}/menu`)
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d?.length) setMenu(d)
      })
      .catch(() => {})
  }, [])

  const notify = s => {
    setToast(s)
    setTimeout(() => setToast(''), 2600)
  }

  const add = item => {
    setCart(old => {
      const found = old.find(x => x.id === item.id)
      return found
        ? old.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x)
        : [...old, { ...item, qty: 1 }]
    })
    notify(`${item.name} added to your bag`)
  }

  const change = (id, delta) => {
    setCart(old => old
      .map(x => x.id === id ? { ...x, qty: x.qty + delta } : x)
      .filter(x => x.qty > 0))
  }

  const remove = id => setCart(old => old.filter(x => x.id !== id))
  const count = cart.reduce((n, x) => n + x.qty, 0)

  return (
    <>
      <Header count={count} />
      <main>
        <Routes>
          <Route path="/" element={<Home menu={menu} add={add} />} />
          <Route path="/about" element={<About />} />
          <Route path="/menu" element={<MenuPage menu={menu} add={add} />} />
          <Route path="/cart" element={<Cart cart={cart} change={change} remove={remove} />} />
          <Route path="/checkout" element={<Checkout cart={cart} clear={() => setCart([])} notify={notify} />} />
          <Route path="/reservation" element={<Reservation notify={notify} />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact notify={notify} />} />
          <Route path="/admin" element={<Admin menu={menu} setMenu={setMenu} />} />
          <Route path="*" element={<Home menu={menu} add={add} />} />
        </Routes>
      </main>
      <Footer />
      <div className={`toast ${toast ? 'show' : ''}`}>
        <CheckCircle size={17} />
        {toast}
      </div>
    </>
  )
}

function Header({ count }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="header">
      <Link className="brand" to="/">
        <span className="brand-mark"><Coffee size={22} /></span>
        <span>GOOD TIMES<small>CAFE • EST. WITH LOVE</small></span>
      </Link>

      <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
        {open ? <X /> : <MenuIcon />}
      </button>

      <nav className={open ? 'nav open' : 'nav'}>
        {[
          ['Home', '/'],
          ['Our Story', '/about'],
          ['Menu', '/menu'],
          ['Gallery', '/gallery'],
          ['Contact', '/contact']
        ].map(([t, p]) => (
          <NavLink key={p} to={p} onClick={() => setOpen(false)}>{t}</NavLink>
        ))}

        <Link className="nav-book" to="/reservation" onClick={() => setOpen(false)}>
          Book a table <ArrowUpRight size={15} />
        </Link>

        <Link className="bag-link" to="/cart" aria-label="Shopping cart">
          <ShoppingBag size={19} />
          <b>{count}</b>
        </Link>
      </nav>
    </header>
  )
}

function Home({ menu, add }) {
  return (
    <>
      <section className="hero" style={{
        backgroundImage: `linear-gradient(90deg,rgba(28,25,20,.78),rgba(28,25,20,.18)),url(${photos.hero})`
      }}>
        <div className="hero-copy">
          <span className="eyebrow light">A LITTLE PAUSE. A LOT OF JOY.</span>
          <h1>Make room<br />for <em>good times.</em></h1>
          <p>Good Food. Great Coffee. Better Memories.</p>
          <div className="hero-actions">
            <Link className="btn btn-light" to="/menu">Explore our menu <ArrowUpRight size={17} /></Link>
            <Link className="text-link light-link" to="/reservation">Book a table <ChevronRight size={16} /></Link>
          </div>
        </div>
        <div className="hero-note"><span>01 / 03</span><i /> YOUR HAPPY PLACE</div>
      </section>

      <section className="intro section wrap">
        <div>
          <span className="eyebrow">WELCOME TO GOOD TIMES</span>
          <h2>More than a cafe.<br /><em>Your everyday happy place.</em></h2>
        </div>
        <p className="intro-text">Come as you are, stay a little longer. From the first sip of coffee to the last bite of dessert, we make the little moments feel special.</p>
      </section>

      <section className="feature-grid wrap">
        <div className="feature-photo">
          <img src={photos.cafe} alt="Freshly brewed coffee in a cafe" />
          <div className="photo-tag">SLOW MORNINGS, GOOD COFFEE</div>
        </div>
        <div className="feature-copy">
          <span className="eyebrow">MADE WITH HEART</span>
          <h2>Fresh flavours.<br /><em>Feel-good moments.</em></h2>
          <p>Thoughtfully made favourites, friendly faces and a space that feels like yours. That's the GOOD TIMES way.</p>
          <Link className="text-link" to="/about">Get to know us <ArrowUpRight size={16} /></Link>
          <div className="mini-values">
            <span><Leaf /> Fresh ingredients</span>
            <span><Heart /> Made with love</span>
          </div>
        </div>
      </section>

      <section className="menu-highlight section">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A FEW HOUSE FAVOURITES</span>
              <h2>Good things <em>on the table.</em></h2>
            </div>
            <Link className="text-link" to="/menu">View full menu <ArrowUpRight size={16} /></Link>
          </div>
          <div className="product-grid">
            {menu.filter(x => x.featured).slice(0, 4).map(item => (
              <Product key={item.id} item={item} add={add} />
            ))}
          </div>
        </div>
      </section>

      <section className="quote-band">
        <span className="eyebrow light">THE GOOD TIMES PROMISE</span>
        <h2>“Come for the coffee.<br /><em>Stay for the feeling.”</em></h2>
        <Link className="btn btn-outline-light" to="/reservation">Save your seat <ArrowUpRight size={16} /></Link>
      </section>

      <section className="visit section wrap">
        <div>
          <span className="eyebrow">COME ON OVER</span>
          <h2>There's always<br /><em>a seat for you.</em></h2>
          <p>Drop by for your daily cup, a catch-up with friends, or a little treat just because.</p>
          <Link className="btn btn-dark" to="/contact">Find us <ArrowUpRight size={16} /></Link>
        </div>
        <div className="visit-card">
          <div><Clock /><b>We're open</b><span>Monday – Sunday</span><strong>10:00 AM – 11:00 PM</strong></div>
          <div><MapPin /><b>Find our cafe</b><span>Ahmedabad, Gujarat, India</span><small>Exact address to be updated by cafe owner</small></div>
        </div>
      </section>
    </>
  )
}

function Product({ item, add, admin = false, onDelete, onEdit }) {
  return (
    <article className="product-card">
      <div className="product-img">
        <img src={item.image} alt={item.name} loading="lazy" />
        {item.featured && <span className="popular">HOUSE FAVOURITE</span>}
      </div>
      <div className="product-info">
        <div className="product-title">
          <h3>{item.name}</h3>
          <b>{money(item.price)}</b>
        </div>
        <p>{item.description}</p>

        {admin ? (
          <div className="admin-actions">
            <button onClick={() => onEdit(item)}>Edit</button>
            <button onClick={() => onDelete(item.id)}>Delete</button>
          </div>
        ) : (
          <button className="add-btn" onClick={() => add(item)}>
            Add to bag <Plus size={15} />
          </button>
        )}
      </div>
    </article>
  )
}

function MenuPage({ menu, add }) {
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const cats = ['All', 'Coffee', 'Tea', 'Cold Beverages', 'Mocktails', 'Pizza', 'Burgers', 'Sandwiches', 'Pasta', 'Desserts', 'Snacks']

  const filtered = menu.filter(x =>
    (category === 'All' || x.category === category) &&
    (x.name + x.description).toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page wrap">
      <PageIntro
        eyebrow="MADE FRESH, JUST FOR YOU"
        title={<>A menu full of <em>good things.</em></>}
        text="Comforting classics, little surprises and all your favourites. Find your next happy bite."
      />

      <div className="menu-tools">
        <input placeholder="Search the menu..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="chips">
          {cats.map(c => (
            <button className={category === c ? 'active' : ''} onClick={() => setCategory(c)} key={c}>{c}</button>
          ))}
        </div>
      </div>

      <div className="product-grid">
        {filtered.map(item => <Product key={item.id} item={item} add={add} />)}
      </div>

      {!filtered.length && <p className="empty">No items found. Try another search.</p>}
    </div>
  )
}

function PageIntro({ eyebrow, title, text }) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  )
}

function About() {
  return (
    <div className="page wrap">
      <PageIntro eyebrow="OUR STORY" title={<>A place to <em>feel good.</em></>} text="GOOD TIMES was imagined as the kind of place you never need a reason to visit." />

      <div className="about-layout">
        <img src={photos.interior} alt="Warm cafe interior" />
        <div>
          <span className="eyebrow">A TABLE FOR EVERYONE</span>
          <h2>Little moments.<br /><em>Big memories.</em></h2>
          <p>We believe a great cafe is about more than what's on the plate. It's the conversations that run long, the familiar faces, the first sip of something wonderful and the feeling of being right where you belong.</p>
          <p>Our mission is simple: serve honest, delicious food and coffee in a welcoming space where everyone can make a little more room for joy.</p>
          <div className="about-sign">See you soon, <b>Team GOOD TIMES</b></div>
        </div>
      </div>

      <div className="values">
        <div><span>01</span><h3>Good ingredients</h3><p>Fresh, thoughtful and full of flavour.</p></div>
        <div><span>02</span><h3>Warm hospitality</h3><p>A friendly hello and a seat saved for you.</p></div>
        <div><span>03</span><h3>Everyday joy</h3><p>Making ordinary days feel a little brighter.</p></div>
      </div>
    </div>
  )
}

function Cart({ cart, change, remove }) {
  const total = cart.reduce((n, x) => n + x.price * x.qty, 0)

  return (
    <div className="page wrap">
      <PageIntro eyebrow="YOUR GOOD TIMES BAG" title={<>A little something <em>for you.</em></>} text="Review your favourites before you check out." />

      <div className="cart-layout">
        <div className="cart-items">
          {cart.length ? cart.map(x => (
            <div className="cart-row" key={x.id}>
              <img src={x.image} alt={x.name} />
              <div className="cart-name">
                <b>{x.name}</b>
                <span>{money(x.price)}</span>
                <button onClick={() => remove(x.id)}><Trash2 size={14} /> Remove</button>
              </div>
              <div className="qty">
                <button onClick={() => change(x.id, -1)}><Minus size={14} /></button>
                <b>{x.qty}</b>
                <button onClick={() => change(x.id, 1)}><Plus size={14} /></button>
              </div>
              <strong>{money(x.price * x.qty)}</strong>
            </div>
          )) : (
            <div className="empty-cart">
              <ShoppingBag size={34} />
              <h3>Your bag is taking a little break.</h3>
              <p>Add something delicious from our menu.</p>
              <Link className="btn btn-dark" to="/menu">Explore menu</Link>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <aside className="summary">
            <h3>Order summary</h3>
            <div><span>Subtotal</span><b>{money(total)}</b></div>
            <div><span>Taxes / delivery</span><span>Calculated at cafe</span></div>
            <hr />
            <div className="summary-total"><b>Total</b><strong>{money(total)}</strong></div>
            <Link className="btn btn-dark full" to="/checkout">Continue to checkout <ArrowUpRight size={16} /></Link>
            <p className="fineprint">Your order will be confirmed by the cafe.</p>
          </aside>
        )}
      </div>
    </div>
  )
}

function Checkout({ cart, clear, notify }) {
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', address: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const total = cart.reduce((n, x) => n + x.price * x.qty, 0)

  const submit = async e => {
    e.preventDefault()
    if (!cart.length) return
    setBusy(true)

    try {
      const r = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: cart.map(x => ({
            menu_item_id: x.id,
            name: x.name,
            price: x.price,
            quantity: x.qty
          })),
          total
        })
      })

      if (!r.ok) throw Error()

      const d = await r.json()
      clear()
      nav('/')
      notify(`Order #${d.id} placed successfully`)
    } catch {
      notify('Could not connect to the order server. Start the backend and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page narrow">
      <PageIntro eyebrow="ALMOST THERE" title={<>Let's make it <em>official.</em></>} text="Add your details and the cafe will receive your order." />

      <form className="form-card" onSubmit={submit}>
        <label>Full name
          <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        </label>

        <label>Phone number
          <input required pattern="[0-9+ -]{10,15}" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        </label>

        <label>Delivery address
          <textarea required rows="3" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
        </label>

        <label>Notes (optional)
          <textarea rows="2" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </label>

        <div className="checkout-total"><span>Order total</span><b>{money(total)}</b></div>

        <button disabled={busy || !cart.length} className="btn btn-dark full">
          {busy ? 'Placing order...' : 'Place order'} <ArrowUpRight size={16} />
        </button>

        <p className="fineprint">Demo checkout: payment is arranged directly with the cafe. No online payment is collected.</p>
      </form>
    </div>
  )
}

function Reservation({ notify }) {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', date: '', time: '', guests: '2', requests: ''
  })
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    setBusy(true)

    try {
      const r = await fetch(`${API}/reservations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })

      if (!r.ok) throw Error()

      const d = await r.json()
      notify(`Reservation request #${d.id} received!`)
      setForm({ name: '', phone: '', email: '', date: '', time: '', guests: '2', requests: '' })
    } catch {
      notify('Reservation server unavailable. Please try again later.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page narrow">
      <PageIntro eyebrow="SAVE YOUR SEAT" title={<>Your table is <em>waiting.</em></>} text="Tell us when you're coming. We'll be in touch to confirm your reservation." />

      <form className="form-card" onSubmit={submit}>
        <div className="form-two">
          <label>Your name
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </label>
          <label>Phone number
            <input required pattern="[0-9+ -]{10,15}" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </label>
        </div>

        <label>Email address
          <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </label>

        <div className="form-two">
          <label>Date
            <input type="date" required min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </label>
          <label>Time
            <input type="time" required value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} />
          </label>
        </div>

        <label>Number of guests
          <select value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>

        <label>Special requests
          <textarea rows="3" value={form.requests} onChange={e => setForm({ ...form, requests: e.target.value })} />
        </label>

        <button disabled={busy} className="btn btn-dark full">
          {busy ? 'Sending request...' : 'Request a table'} <ArrowUpRight size={16} />
        </button>
      </form>
    </div>
  )
}

function Gallery() {
  const imgs = [
    photos.cafe,
    photos.interior,
    photos.coffee,
    photos.pastry,
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=900&q=80'
  ]

  return (
    <div className="page wrap">
      <PageIntro eyebrow="A GLIMPSE OF THE GOOD LIFE" title={<>A little look <em>around.</em></>} text="The coffee, the company, the cosy corners. Here's a taste of GOOD TIMES." />

      <div className="gallery-grid">
        {imgs.map((src, i) => (
          <img key={src + i} src={src} alt={['Cafe coffee', 'Cafe interior', 'Coffee', 'Fresh pastry', 'Coffee moments', 'Cafe atmosphere'][i]} loading="lazy" />
        ))}
      </div>
    </div>
  )
}

function Contact({ notify }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const submit = async e => {
    e.preventDefault()

    try {
      const r = await fetch(`${API}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })

      if (!r.ok) throw Error()

      notify('Thanks! Your message has been sent.')
      setForm({ name: '', email: '', message: '' })
    } catch {
      notify('Could not send message. Please try again when the server is running.')
    }
  }

  return (
    <div className="page wrap">
      <PageIntro eyebrow="SAY HELLO" title={<>We'd love to <em>hear from you.</em></>} text="Questions, feedback or just want to say hi? Drop us a note." />

      <div className="contact-layout">
        <div className="contact-details">
          <div>
            <MapPin />
            <span><b>Visit us</b>Ahmedabad, Gujarat, India<br /><small>Update with your exact cafe address</small></span>
          </div>

          <div>
            <Phone />
            <span><b>Call us</b>+91 00000 00000<br /><small>Replace with cafe phone number</small></span>
          </div>

          <div>
            <Clock />
            <span><b>Opening hours</b>Every day, 10:00 AM – 11:00 PM</span>
          </div>

          <div>
            <span>📷</span>
            <span><b>Follow along</b>@goodtimes.cafe</span>
          </div>

          <div className="map-placeholder">
            <MapPin size={28} />
            <b>GOOD TIMES Cafe</b>
            <span>Ahmedabad, Gujarat</span>
            <small>Add your Google Maps embed after confirming the cafe address.</small>
          </div>
        </div>

        <form className="form-card" onSubmit={submit}>
          <h3>Send us a message</h3>

          <label>Your name
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </label>

          <label>Email address
            <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </label>

          <label>Your message
            <textarea required rows="5" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
          </label>

          <button className="btn btn-dark full">Send message <ArrowUpRight size={16} /></button>
        </form>
      </div>
    </div>
  )
}

function Admin({ menu, setMenu }) {
  const [token, setToken] = useState(localStorage.getItem('gt-admin-token') || '')
  const [password, setPassword] = useState('')
  const [data, setData] = useState(null)
  const [editing, setEditing] = useState(null)
  const [err, setErr] = useState('')

  const load = () => fetch(`${API}/admin/dashboard`, {
    headers: { Authorization: `Bearer ${token}` }
  })
    .then(r => {
      if (!r.ok) throw Error('Session expired or backend unavailable')
      return r.json()
    })
    .then(setData)
    .catch(e => setErr(e.message))

  useEffect(() => {
    if (token) load()
  }, [token])

  const login = async e => {
    e.preventDefault()

    try {
      const r = await fetch(`${API}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })

      const d = await r.json()
      if (!r.ok) throw Error(d.error || 'Login failed')

      localStorage.setItem('gt-admin-token', d.token)
      setToken(d.token)
      setErr('')
    } catch (e) {
      setErr(e.message)
    }
  }

  const save = async e => {
    e.preventDefault()
    const payload = { ...editing, price: Number(editing.price) }

    try {
      const r = await fetch(`${API}/admin/menu${editing.id ? '/' + editing.id : ''}`, {
        method: editing.id ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (!r.ok) throw Error()

      const m = await fetch(`${API}/menu`).then(x => x.json())
      setMenu(m)
      setEditing(null)
      load()
    } catch {
      setErr('Could not save menu item')
    }
  }

  const del = async id => {
    if (!confirm('Delete this menu item?')) return

    await fetch(`${API}/admin/menu/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    })

    setMenu(await fetch(`${API}/menu`).then(x => x.json()))
    load()
  }

  if (!token) {
    return (
      <div className="page narrow">
        <PageIntro eyebrow="CAFE MANAGEMENT" title={<>Admin <em>login.</em></>} text="Sign in to manage your menu, orders and reservations." />

        <form className="form-card" onSubmit={login}>
          <label>Admin password
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          </label>

          <button className="btn btn-dark full">Sign in</button>

          {err && <p className="error">{err}</p>}

          <p className="fineprint">Default local password: change-me-now (change it in the backend .env before deployment).</p>
        </form>
      </div>
    )
  }

  return (
    <div className="page wrap">
      <PageIntro eyebrow="GOOD TIMES CONTROL ROOM" title={<>A look behind <em>the counter.</em></>} text="Manage your cafe from one place." />

      <div className="admin-top">
        <button className="btn btn-outline" onClick={() => {
          localStorage.removeItem('gt-admin-token')
          setToken('')
          setData(null)
        }}>Log out</button>

        <button className="btn btn-dark" onClick={() => setEditing({
          name: '', category: 'Coffee', description: '', price: 0, image: '', featured: false
        })}>Add menu item <Plus size={16} /></button>
      </div>

      {err && <p className="error">{err}</p>}

      {data && (
        <>
          <div className="stats">
            <div><span>Orders</span><b>{data.stats.orders}</b></div>
            <div><span>Reservations</span><b>{data.stats.reservations}</b></div>
            <div><span>Messages</span><b>{data.stats.messages}</b></div>
            <div><span>Menu items</span><b>{data.stats.menu_items}</b></div>
          </div>

          {editing && (
            <form className="form-card admin-edit" onSubmit={save}>
              <h3>{editing.id ? 'Edit' : 'Add'} menu item</h3>

              <div className="form-two">
                <label>Name
                  <input required value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} />
                </label>

                <label>Category
                  <input required value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} />
                </label>
              </div>

              <label>Description
                <input required value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} />
              </label>

              <div className="form-two">
                <label>Price (₹)
                  <input type="number" min="0" required value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} />
                </label>

                <label>Image URL
                  <input required value={editing.image} onChange={e => setEditing({ ...editing, image: e.target.value })} />
                </label>
              </div>

              <label className="check">
                <input type="checkbox" checked={!!editing.featured} onChange={e => setEditing({ ...editing, featured: e.target.checked })} />
                House favourite
              </label>

              <div className="admin-actions">
                <button className="btn btn-dark">Save item</button>
                <button type="button" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            </form>
          )}

          <h2 className="admin-section-title">Menu management</h2>

          <div className="admin-menu">
            {menu.map(item => (
              <Product key={item.id} item={item} admin onEdit={setEditing} onDelete={del} />
            ))}
          </div>

          <h2 className="admin-section-title">Recent orders</h2>
          <DataTable rows={data.orders} fields={['id', 'customer_name', 'phone', 'total', 'status', 'created_at']} />

          <h2 className="admin-section-title">Reservations</h2>
          <DataTable rows={data.reservations} fields={['id', 'name', 'phone', 'date', 'time', 'guests', 'status']} />

          <h2 className="admin-section-title">Customer enquiries</h2>
          <DataTable rows={data.messages} fields={['id', 'name', 'email', 'message', 'created_at']} />
        </>
      )}
    </div>
  )
}

function DataTable({ rows, fields }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{fields.map(f => <th key={f}>{f.replace('_', ' ')}</th>)}</tr>
        </thead>
        <tbody>
          {rows?.length ? rows.map((r, i) => (
            <tr key={r.id || i}>
              {fields.map(f => <td key={f}>{String(r[f] ?? '')}</td>)}
            </tr>
          )) : (
            <tr><td colSpan={fields.length}>Nothing here yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-main">
        <div>
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark"><Coffee /></span>
            <span>GOOD TIMES<small>CAFE • EST. WITH LOVE</small></span>
          </Link>
          <p>Good Food. Great Coffee.<br />Better Memories.</p>
        </div>

        <div>
          <b>Explore</b>
          <Link to="/about">Our story</Link>
          <Link to="/menu">Menu</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/reservation">Reservations</Link>
        </div>

        <div>
          <b>Come say hello</b>
          <span>Ahmedabad, Gujarat, India</span>
          <span>Every day · 10 AM – 11 PM</span>
          <span>+91 00000 00000</span>
        </div>

        <div className="footer-note">
          Make today<br />
          <em>a good one.</em>
          <span>© {new Date().getFullYear()} GOOD TIMES Cafe</span>
        </div>
      </div>
    </footer>
  )
}

export default App
