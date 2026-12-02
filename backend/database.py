import sqlite3
from config import DATABASE_PATH

def get_db():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    conn = get_db()
    conn.executescript("""
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, category TEXT NOT NULL,
      description TEXT NOT NULL, price REAL NOT NULL CHECK(price >= 0), image TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT, customer_name TEXT NOT NULL, phone TEXT NOT NULL,
      address TEXT NOT NULL, notes TEXT DEFAULT '', total REAL NOT NULL, status TEXT NOT NULL DEFAULT 'Received',
      items_json TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
      date TEXT NOT NULL, time TEXT NOT NULL, guests INTEGER NOT NULL, requests TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL,
      message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    """)
    if conn.execute("SELECT COUNT(*) FROM menu_items").fetchone()[0] == 0:
        seed = [
        ("Velvet Cappuccino","Coffee","Double espresso, silky steamed milk and cocoa.",160,"https://images.unsplash.com/photo-1534778101976-628467b9f9f4?auto=format&fit=crop&w=800&q=80",1),
        ("Iced Caramel Latte","Cold Beverages","Chilled espresso, creamy milk and house caramel.",190,"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",1),
        ("Garden Pesto Pizza","Pizza","Basil pesto, roasted vegetables and mozzarella.",340,"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=800&q=80",1),
        ("Truffle Mushroom Pasta","Pasta","Creamy mushroom sauce, herbs and parmesan.",320,"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80",0),
        ("Classic Club Sandwich","Sandwiches","Toasted sourdough, crisp greens and signature sauce.",240,"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",0),
        ("Chocolate Fudge Cake","Desserts","Deep chocolate layers with smooth ganache.",180,"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",1),
        ("Masala Chai","Tea","Black tea brewed with warming spices.",90,"https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=80",0),
        ("Berry Mint Cooler","Mocktails","Fresh berries, mint, citrus and sparkling fizz.",170,"https://images.unsplash.com/photo-1513558161293-cd5f6e6c5b8f?auto=format&fit=crop&w=800&q=80",0),
        ("Good Times Burger","Burgers","Juicy patty, house pickles and toasted brioche.",290,"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",0),
        ("Loaded Nachos","Snacks","Nachos with salsa, cheese and jalapeños.",210,"https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=800&q=80",0)
        ]
        conn.executemany("INSERT INTO menu_items(name,category,description,price,image,featured) VALUES(?,?,?,?,?,?)", seed)
    conn.commit()
    conn.close()
