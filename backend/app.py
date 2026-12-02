import json, hmac
from datetime import date
from functools import wraps
from flask import Flask, jsonify, request
from flask_cors import CORS
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from werkzeug.security import check_password_hash, generate_password_hash
from config import SECRET_KEY, ADMIN_PASSWORD, FRONTEND_ORIGIN
from database import get_db, init_db

app = Flask(__name__)
app.config["SECRET_KEY"] = SECRET_KEY
CORS(app, resources={r"/api/*": {"origins": [FRONTEND_ORIGIN, "http://127.0.0.1:5173"]}})
serializer = URLSafeTimedSerializer(SECRET_KEY, salt="good-times-admin")
# Store only a hash in memory; environment variable remains the source of truth.
ADMIN_HASH = generate_password_hash(ADMIN_PASSWORD)

def admin_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        auth = request.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return jsonify(error="Admin authentication required"), 401
        try:
            payload = serializer.loads(auth[7:], max_age=8*60*60)
            if payload.get("role") != "admin":
                raise BadSignature("wrong role")
        except (BadSignature, SignatureExpired):
            return jsonify(error="Invalid or expired admin session"), 401
        return fn(*args, **kwargs)
    return wrapped

def rows_to_dict(rows):
    return [dict(row) for row in rows]

@app.get("/api/health")
def health():
    return jsonify(status="ok", service="GOOD TIMES Cafe API")

@app.get("/api/menu")
def menu():
    conn=get_db()
    data=rows_to_dict(conn.execute("SELECT * FROM menu_items ORDER BY id").fetchall())
    conn.close()
    for item in data: item["featured"] = bool(item["featured"])
    return jsonify(data)

@app.post("/api/orders")
def create_order():
    d=request.get_json(silent=True) or {}
    required=["name","phone","address","items","total"]
    if any(not d.get(k) for k in required) or not isinstance(d["items"],list) or not d["items"]:
        return jsonify(error="Please provide name, phone, address and at least one item"),400
    try:
        total=float(d["total"])
        if total < 0: raise ValueError()
        for item in d["items"]:
            if int(item.get("quantity",0)) < 1 or float(item.get("price",-1)) < 0: raise ValueError()
    except (ValueError,TypeError):
        return jsonify(error="Invalid order totals or quantities"),400
    conn=get_db()
    cur=conn.execute("INSERT INTO orders(customer_name,phone,address,notes,total,items_json) VALUES(?,?,?,?,?,?)",
      (d["name"].strip(),d["phone"].strip(),d["address"].strip(),d.get("notes",""),total,json.dumps(d["items"])))
    conn.commit(); oid=cur.lastrowid; conn.close()
    return jsonify(id=oid,status="Received"),201

@app.post("/api/reservations")
def create_reservation():
    d=request.get_json(silent=True) or {}
    required=["name","phone","email","date","time","guests"]
    if any(not d.get(k) for k in required): return jsonify(error="Please complete all required fields"),400
    try:
        guests=int(d["guests"])
        if guests<1 or guests>30 or date.fromisoformat(d["date"])<date.today(): raise ValueError()
    except ValueError: return jsonify(error="Please provide a valid future date and guest count"),400
    conn=get_db()
    cur=conn.execute("INSERT INTO reservations(name,phone,email,date,time,guests,requests) VALUES(?,?,?,?,?,?,?)",
      (d["name"].strip(),d["phone"].strip(),d["email"].strip(),d["date"],d["time"],guests,d.get("requests","")))
    conn.commit(); rid=cur.lastrowid; conn.close()
    return jsonify(id=rid,status="Pending"),201

@app.post("/api/contact")
def contact():
    d=request.get_json(silent=True) or {}
    if not all(str(d.get(k,"")).strip() for k in ["name","email","message"]):
        return jsonify(error="Name, email and message are required"),400
    conn=get_db()
    cur=conn.execute("INSERT INTO messages(name,email,message) VALUES(?,?,?)",(d["name"].strip(),d["email"].strip(),d["message"].strip()))
    conn.commit(); mid=cur.lastrowid; conn.close()
    return jsonify(id=mid,message="Received"),201

@app.post("/api/admin/login")
def admin_login():
    d=request.get_json(silent=True) or {}
    supplied=str(d.get("password",""))
    if not hmac.compare_digest(supplied, ADMIN_PASSWORD):
        return jsonify(error="Incorrect admin password"),401
    return jsonify(token=serializer.dumps({"role":"admin"}))

@app.get("/api/admin/dashboard")
@admin_required
def dashboard():
    conn=get_db()
    stats={key:conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0] for key,table in
           [("orders","orders"),("reservations","reservations"),("messages","messages"),("menu_items","menu_items")]}
    orders=rows_to_dict(conn.execute("SELECT id,customer_name,phone,total,status,created_at FROM orders ORDER BY id DESC LIMIT 100").fetchall())
    reservations=rows_to_dict(conn.execute("SELECT id,name,phone,date,time,guests,status FROM reservations ORDER BY id DESC LIMIT 100").fetchall())
    messages=rows_to_dict(conn.execute("SELECT id,name,email,message,created_at FROM messages ORDER BY id DESC LIMIT 100").fetchall())
    conn.close()
    return jsonify(stats=stats,orders=orders,reservations=reservations,messages=messages)

@app.post("/api/admin/menu")
@admin_required
def add_menu_item():
    d=request.get_json(silent=True) or {}
    if not all(str(d.get(k,"")).strip() for k in ["name","category","description","image"]): return jsonify(error="All menu fields are required"),400
    try: price=float(d["price"]); assert price>=0
    except Exception: return jsonify(error="Price must be zero or more"),400
    conn=get_db(); cur=conn.execute("INSERT INTO menu_items(name,category,description,price,image,featured) VALUES(?,?,?,?,?,?)",
      (d["name"],d["category"],d["description"],price,d["image"],int(bool(d.get("featured")))))
    conn.commit(); iid=cur.lastrowid; conn.close()
    return jsonify(id=iid),201

@app.put("/api/admin/menu/<int:item_id>")
@admin_required
def update_menu_item(item_id):
    d=request.get_json(silent=True) or {}
    try: price=float(d["price"]); assert price>=0
    except Exception: return jsonify(error="Valid price is required"),400
    conn=get_db()
    cur=conn.execute("UPDATE menu_items SET name=?,category=?,description=?,price=?,image=?,featured=? WHERE id=?",
      (d.get("name",""),d.get("category",""),d.get("description",""),price,d.get("image",""),int(bool(d.get("featured"))),item_id))
    conn.commit(); conn.close()
    if cur.rowcount==0: return jsonify(error="Menu item not found"),404
    return jsonify(updated=True)

@app.delete("/api/admin/menu/<int:item_id>")
@admin_required
def delete_menu_item(item_id):
    conn=get_db(); cur=conn.execute("DELETE FROM menu_items WHERE id=?",(item_id,)); conn.commit(); conn.close()
    if cur.rowcount==0: return jsonify(error="Menu item not found"),404
    return jsonify(deleted=True)

if __name__ == "__main__":
    init_db()
    app.run(host="127.0.0.1",port=5000,debug=True)
