const express = require("express");
const path = require("path");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const rootDir = path.join(__dirname);

app.use(cors());
app.use(express.json({ limit: "10kb" }));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

const PORT = process.env.PORT || 3000;

const VALID_CODES = [
  "1234", "5678", "9012", "3456", "7890",
  "2345", "6789", "0123", "4567", "8901",
  "1357", "2468", "3579", "4680", "5791",
  "6802", "7913", "8024", "9135", "0246"
];

async function initDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL manquant. Ajoute l'env variable sur Render.");
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS activations (
      code VARCHAR(4) PRIMARY KEY,
      device_id VARCHAR(128) NOT NULL,
      name VARCHAR(120) NOT NULL,
      activated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

function normalizeCode(input) {
  const s = String(input ?? "").replace(/\D/g, "");
  if (s.length === 0) return "";
  if (s.length <= 4) return s.padStart(4, "0").slice(-4);
  return s.slice(-4);
}

function normalizeDeviceId(input) {
  return String(input ?? "").trim().slice(0, 128);
}

app.get("/api/health", async (req, res) => {
  res.json({ ok: true });
});

// Optionnel: renvoie la liste des codes valides (désactivé par défaut).
app.get("/api/codes", (req, res) => {
  if (process.env.PUBLIC_CODES_LIST !== "1") {
    return res.status(404).json({ ok: false });
  }
  res.json({ validCodes: VALID_CODES });
});

app.post("/api/login", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  const deviceId = normalizeDeviceId(req.body?.deviceId);
  const code = normalizeCode(req.body?.code);

  if (!name) {
    return res.status(400).json({ ok: false, error: "Entrez votre prénom et nom." });
  }
  if (!/^\d{4}$/.test(code)) {
    return res.status(400).json({ ok: false, error: "Le code doit être composé de 4 chiffres." });
  }
  if (!VALID_CODES.includes(code)) {
    return res.status(401).json({ ok: false, error: "Code invalide." });
  }

  // Les 100 codes sont utilisables partout (tout appareil, tout navigateur) : la connexion ne dépend pas de la base.
  try {
    if (deviceId) {
      await pool.query(
        `INSERT INTO activations (code, device_id, name)
         VALUES ($1, $2, $3)
         ON CONFLICT (code) DO UPDATE SET
           device_id = EXCLUDED.device_id,
           name = EXCLUDED.name,
           activated_at = now()`,
        [code, deviceId, name]
      );
    }
  } catch (err) {
    console.error("activations (non bloquant):", err);
  }
  return res.json({ ok: true, status: "ok" });
});

app.post("/api/logout", async (req, res) => {
  const deviceId = normalizeDeviceId(req.body?.deviceId);
  const code = normalizeCode(req.body?.code);

  if (!/^\d{4}$/.test(code)) {
    return res.json({ ok: true });
  }

  try {
    if (deviceId) {
      await pool.query("DELETE FROM activations WHERE code = $1 AND device_id = $2", [code, deviceId]);
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error("logout (non bloquant):", err);
    return res.json({ ok: true });
  }
});

// Pages HTML / CSS / JS du projet (un seul déploiement Render : site + API)
app.use(express.static(rootDir, { index: "index.html", extensions: ["html"] }));

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB init failed:", err);
    process.exit(1);
  });
