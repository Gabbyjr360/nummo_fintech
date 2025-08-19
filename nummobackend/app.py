from flask import Flask, request, jsonify
import sqlite3
from datetime import datetime
import hashlib

app = Flask(__name__)

# Initialize databases
def init_db():
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users 
                 (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT, token TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS savings 
                 (id INTEGER PRIMARY KEY, user_id INTEGER, amount REAL, saved REAL, date TEXT,
                  FOREIGN KEY (user_id) REFERENCES users(id))''')
    c.execute('''CREATE TABLE IF NOT EXISTS bills 
                 (id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, amount REAL, status TEXT,
                  FOREIGN KEY (user_id) REFERENCES users(id))''')
    c.execute('''CREATE TABLE IF NOT EXISTS goals 
                 (id INTEGER PRIMARY KEY, user_id INTEGER, target REAL, current REAL, date_set TEXT,
                  FOREIGN KEY (user_id) REFERENCES users(id))''')
    conn.commit()
    conn.close()

init_db()

# Hash password for security
def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

# Generate a simple token
def generate_token(username):
    return hashlib.sha256((username + datetime.now().strftime('%Y%m%d%H')).encode()).hexdigest()

# Authenticate user
def authenticate(token):
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    user = c.execute("SELECT id FROM users WHERE token = ?", (token,)).fetchone()
    conn.close()
    return user[0] if user else None

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data['username']
    password = hash_password(data['password'])
    token = generate_token(username)
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    try:
        c.execute("INSERT INTO users (username, password, token) VALUES (?, ?, ?)",
                  (username, password, token))
        conn.commit()
        return jsonify({'message': 'User created', 'token': token})
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'error': 'Username already exists'}), 400
    finally:
        conn.close()

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data['username']
    password = hash_password(data['password'])
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    user = c.execute("SELECT token FROM users WHERE username = ? AND password = ?", (username, password)).fetchone()
    conn.close()
    if user:
        return jsonify({'message': 'Login successful', 'token': user[0]})
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/add_savings', methods=['POST'])
def add_savings():
    token = request.headers.get('Authorization')
    user_id = authenticate(token)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.get_json()
    amount = float(data['amount'])
    rounded = -(-amount // 1)  # Round up to next integer
    saved = rounded - amount
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    c.execute("INSERT INTO savings (user_id, amount, saved, date) VALUES (?, ?, ?, ?)",
              (user_id, amount, saved, datetime.now().strftime('%Y-%m-%d')))
    conn.commit()
    # Update goal progress
    goal = c.execute("SELECT current FROM goals WHERE user_id = ? LIMIT 1", (user_id,)).fetchone()
    if goal:
        c.execute("UPDATE goals SET current = current + ? WHERE user_id = ?", (saved, user_id))
        conn.commit()
    total_saved = c.execute("SELECT SUM(saved) FROM savings WHERE user_id = ?", (user_id,)).fetchone()[0] or 0
    conn.close()
    return jsonify({'saved': saved, 'total_saved': total_saved})

@app.route('/get_total_saved', methods=['GET'])
def get_total_saved():
    token = request.headers.get('Authorization')
    user_id = authenticate(token)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    total = c.execute("SELECT SUM(saved) FROM savings WHERE user_id = ?", (user_id,)).fetchone()[0] or 0
    conn.close()
    return jsonify({'total_saved': total})

@app.route('/add_bill', methods=['POST'])
def add_bill():
    token = request.headers.get('Authorization')
    user_id = authenticate(token)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.get_json()
    name = data['name']
    amount = float(data['amount'])
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    c.execute("INSERT INTO bills (user_id, name, amount, status) VALUES (?, ?, ?, ?)",
              (user_id, name, amount, 'active'))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Bill added', 'bill_id': c.lastrowid})

@app.route('/get_bills', methods=['GET'])
def get_bills():
    token = request.headers.get('Authorization')
    user_id = authenticate(token)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    bills = c.execute("SELECT * FROM bills WHERE user_id = ?", (user_id,)).fetchall()
    result = []
    for bill in bills:
        suggestion = f"Negotiate {bill[3] * 0.1:.2f} off {bill[3]:.2f} {bill[2]} bill"
        result.append({'id': bill[0], 'name': bill[2], 'amount': bill[3], 'status': bill[4], 'suggestion': suggestion})
    conn.close()
    return jsonify(result)

@app.route('/cancel_bill', methods=['POST'])
def cancel_bill():
    token = request.headers.get('Authorization')
    user_id = authenticate(token)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.get_json()
    bill_id = int(data['id'])
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    c.execute("UPDATE bills SET status = 'canceled' WHERE id = ? AND user_id = ?", (bill_id, user_id))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Bill canceled'})

@app.route('/set_goal', methods=['POST'])
def set_goal():
    token = request.headers.get('Authorization')
    user_id = authenticate(token)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.get_json()
    target = float(data['target'])
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    c.execute("INSERT OR REPLACE INTO goals (user_id, target, current, date_set) VALUES (?, ?, ?, ?)",
              (user_id, target, 0, datetime.now().strftime('%Y-%m-%d')))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Goal set', 'target': target})

@app.route('/get_goal', methods=['GET'])
def get_goal():
    token = request.headers.get('Authorization')
    user_id = authenticate(token)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    conn = sqlite3.connect('nummo.db')
    c = conn.cursor()
    goal = c.execute("SELECT target, current FROM goals WHERE user_id = ? LIMIT 1", (user_id,)).fetchone()
    if goal:
        return jsonify({'target': goal[0], 'current': goal[1], 'progress': (goal[1] / goal[0] * 100) if goal[0] > 0 else 0})
    return jsonify({'target': 0, 'current': 0, 'progress': 0})

@app.route('/')
def home():
    return jsonify({'message': 'NUMMO backend is alive!'})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)