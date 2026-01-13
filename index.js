// ==========================
// Chatbot BPS Lembata - Final
// ==========================
const express = require("express");
const OpenAI = require("openai");
const path = require("path");
require("dotenv").config();
const cors = require("cors");

const app = express();

// ===== Middleware =====
app.use(cors()); // biar bisa akses dari browser
app.use(express.json());
app.use(express.static(__dirname)); // akses file statis: CSS/JS/gambar

// ===== Konfigurasi OpenAI =====
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ===== FAQ Auto Reply =====
const faq = [
  {
    keyword: ["penduduk"],
    answer:
      "Informasi data penduduk Kabupaten Lembata dapat dilihat pada website resmi BPS Lembata: https://lembatakab.bps.go.id",
  },
  {
    keyword: ["kemiskinan"],
    answer:
      "Data kemiskinan Kabupaten Lembata tersedia pada publikasi resmi BPS Lembata.",
  },
  {
    keyword: ["alamat", "kontak"],
    answer:
      "BPS Kabupaten Lembata beralamat di Lewoleba. Informasi kontak lengkap tersedia di website resmi BPS.",
  },
  {
    keyword: ["rilis", "jadwal"],
    answer:
      "Jadwal rilis data statistik mengikuti kalender rilis resmi BPS.",
  },
];

// ===== Fungsi Auto Reply =====
function autoReply(message) {
  const text = message.toLowerCase();
  for (let item of faq) {
    if (item.keyword.some((k) => text.includes(k))) {
      return item.answer;
    }
  }
  return null;
}

// ===== Fungsi AI Reply =====
async function aiReply(message) {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Anda adalah chatbot resmi BPS Kabupaten Lembata." },
        { role: "user", content: message }
      ],
    });
    return completion.choices[0].message.content;
  } catch (err) {
    console.error("=== ERROR AI ===");
    console.error(err);
    return "Maaf, layanan AI saat ini tidak tersedia.";
  }
}


// ===== Endpoint Chat =====
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.json({ reply: "Mohon ketik pesan terlebih dahulu." });
    }

    let reply = autoReply(message);
    if (!reply) {
      reply = await aiReply(message);
    }

    res.json({ reply });
  } catch (err) {
    console.error("Error endpoint /chat:", err);
    res.json({
      reply:
        "Mohon maaf, saat ini layanan chatbot BPS Lembata sedang mengalami kendala.",
    });
  }
});

// ===== Route Halaman Utama =====
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "test.html"));
});

// ===== Jalankan Server =====
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Chatbot BPS Lembata berjalan di http://localhost:${PORT}`);
});
