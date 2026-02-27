import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const app = express();
const PORT = 3000;
const db = new Database("avicola.db");

// Initialize Database with mock data for the demo
db.exec(`
  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    password TEXT NOT NULL,
    role_id INTEGER,
    FOREIGN KEY(role_id) REFERENCES roles(id)
  );

  CREATE TABLE IF NOT EXISTS modulos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    icon TEXT,
    path TEXT
  );

  CREATE TABLE IF NOT EXISTS submodulos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    modulo_id INTEGER,
    nombre TEXT NOT NULL,
    path TEXT,
    FOREIGN KEY(modulo_id) REFERENCES modulos(id)
  );

  CREATE TABLE IF NOT EXISTS permisos (
    role_id INTEGER,
    modulo_id INTEGER,
    PRIMARY KEY(role_id, modulo_id),
    FOREIGN KEY(role_id) REFERENCES roles(id),
    FOREIGN KEY(modulo_id) REFERENCES modulos(id)
  );

  CREATE TABLE IF NOT EXISTS caja (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT CHECK(tipo IN ('ingreso', 'egreso')),
    monto DECIMAL(10,2),
    descripcion TEXT,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS bandejas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT CHECK(tipo IN ('entrada', 'salida')),
    cantidad INTEGER,
    cliente_proveedor TEXT,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed data if empty
const rolesCount = db.prepare("SELECT COUNT(*) as count FROM roles").get() as { count: number };
if (rolesCount.count === 0) {
  db.prepare("INSERT INTO roles (nombre) VALUES (?)").run("Administrador");
  db.prepare("INSERT INTO roles (nombre) VALUES (?)").run("Operador");

  db.prepare("INSERT INTO usuarios (username, password, role_id) VALUES (?, ?, ?)").run("admin", "admin123", 1);
  db.prepare("INSERT INTO usuarios (username, password, role_id) VALUES (?, ?, ?)").run("user", "user123", 2);

  db.prepare("INSERT INTO modulos (nombre, icon, path) VALUES (?, ?, ?)").run("Caja", "Wallet", "/caja");
  db.prepare("INSERT INTO modulos (nombre, icon, path) VALUES (?, ?, ?)").run("Bandejas", "Layers", "/bandejas");
  db.prepare("INSERT INTO modulos (nombre, icon, path) VALUES (?, ?, ?)").run("Usuarios", "Users", "/usuarios");

  // Submodulos
  db.prepare("INSERT INTO submodulos (modulo_id, nombre, path) VALUES (?, ?, ?)").run(1, "Movimientos", "/caja/movimientos");
  db.prepare("INSERT INTO submodulos (modulo_id, nombre, path) VALUES (?, ?, ?)").run(1, "Cierre Diario", "/caja/cierre");
  db.prepare("INSERT INTO submodulos (modulo_id, nombre, path) VALUES (?, ?, ?)").run(2, "Stock Actual", "/bandejas/stock");
  db.prepare("INSERT INTO submodulos (modulo_id, nombre, path) VALUES (?, ?, ?)").run(2, "Registrar Movimiento", "/bandejas/registro");

  // Permisos: Admin has all, User only Caja and Bandejas
  db.prepare("INSERT INTO permisos (role_id, modulo_id) VALUES (?, ?)").run(1, 1);
  db.prepare("INSERT INTO permisos (role_id, modulo_id) VALUES (?, ?)").run(1, 2);
  db.prepare("INSERT INTO permisos (role_id, modulo_id) VALUES (?, ?)").run(1, 3);
  db.prepare("INSERT INTO permisos (role_id, modulo_id) VALUES (?, ?)").run(2, 1);
  db.prepare("INSERT INTO permisos (role_id, modulo_id) VALUES (?, ?)").run(2, 2);
}

app.use(express.json());

// Middleware de Autenticación (Simulado para el demo)
const authMiddleware = (req: any, res: any, next: any) => {
  // En un entorno real, verificaríamos un JWT
  // Para el demo, asumimos que el usuario es el Admin (role_id 1)
  req.user = { id: 1, role_id: 1, username: "admin" };
  next();
};

// API: Obtener Menús y Permisos
app.get("/api/auth/permissions", authMiddleware, (req: any, res) => {
  const roleId = req.user.role_id;
  
  const modulos = db.prepare(`
    SELECT m.* FROM modulos m
    JOIN permisos p ON m.id = p.modulo_id
    WHERE p.role_id = ?
  `).all(roleId);

  const submodulos = db.prepare(`
    SELECT s.* FROM submodulos s
    JOIN modulos m ON s.modulo_id = m.id
    JOIN permisos p ON m.id = p.modulo_id
    WHERE p.role_id = ?
  `).all(roleId);

  res.json({
    user: req.user,
    modulos,
    submodulos
  });
});

// API: Caja
app.get("/api/caja", authMiddleware, (req, res) => {
  const movimientos = db.prepare("SELECT * FROM caja ORDER BY fecha DESC LIMIT 50").all();
  res.json(movimientos);
});

app.post("/api/caja", authMiddleware, (req, res) => {
  const { tipo, monto, descripcion } = req.body;
  db.prepare("INSERT INTO caja (tipo, monto, descripcion) VALUES (?, ?, ?)").run(tipo, monto, descripcion);
  res.json({ success: true });
});

// API: Bandejas
app.get("/api/bandejas", authMiddleware, (req, res) => {
  const movimientos = db.prepare("SELECT * FROM bandejas ORDER BY fecha DESC LIMIT 50").all();
  res.json(movimientos);
});

app.post("/api/bandejas", authMiddleware, (req, res) => {
  const { tipo, cantidad, cliente_proveedor } = req.body;
  db.prepare("INSERT INTO bandejas (tipo, cantidad, cliente_proveedor) VALUES (?, ?, ?)").run(tipo, cantidad, cliente_proveedor);
  res.json({ success: true });
});

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  }).then((vite) => {
    app.use(vite.middlewares);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
} else {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
