const express = require("express");
const cors = require("cors");
const Groq = require("groq-sdk");

const app = express();
app.use(cors());
app.use(express.json());

// 🔑 PUT YOUR REAL API KEY HERE
const groq = new Groq({
  apiKey: "gsk_abc123xyz456...",
});

// 🔹 Fake Database
let db = [];

// =============================
// ✅ ROOT CHECK
// =============================
app.get("/", (req, res) => {
  res.send("Backend is running with AI 🚀");
});

// =============================
// ✅ TOOL 1: LOG INTERACTION
// =============================
app.post("/log", (req, res) => {
  db.push(req.body);
  res.json({ status: "saved", data: req.body });
});

// =============================
// ✅ TOOL 2: CHAT (REAL AI)
// =============================
app.post("/chat", async (req, res) => {
  const message = req.body.message;

  try {
    const completion = await groq.chat.completions.create({
      model: "gemma2-9b-it",
      messages: [
        {
          role: "system",
          content:
            "Extract doctor name, hospital, and notes. Return ONLY JSON like {\"name\":\"Dr X\",\"hospital\":\"Apollo Hospital\",\"notes\":\"...\"}",
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    let aiText = completion.choices[0].message.content;

    console.log("AI RAW:", aiText);

    // 🔥 Extract JSON safely (important fix)
    let jsonMatch = aiText.match(/\{[\s\S]*\}/);

    let parsed;
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        parsed = {
          name: "AI Parsed",
          hospital: "Unknown",
          notes: message,
        };
      }
    } else {
      parsed = {
        name: "AI Parsed",
        hospital: "Unknown",
        notes: message,
      };
    }

    db.push(parsed);

    res.json({
      parsed,
      summary: `Interaction with ${parsed.name} at ${parsed.hospital}`,
      suggestion: "Follow up in 2 weeks",
    });

  } catch (err) {
    console.error("AI Error:", err);

    // fallback if AI fails
    res.json({
      parsed: {
        name: "Fallback",
        hospital: "Unknown",
        notes: message,
      },
      summary: "AI failed, fallback used",
      suggestion: "Follow up manually",
    });
  }
});

// =============================
// ✅ TOOL 3: FETCH ALL
// =============================
app.get("/all", (req, res) => {
  res.json(db);
});

// =============================
// ✅ TOOL 4: EDIT
// =============================
app.put("/edit/:id", (req, res) => {
  const id = parseInt(req.params.id);

  if (db[id]) {
    db[id] = { ...db[id], ...req.body };
    res.json({ status: "updated", data: db[id] });
  } else {
    res.status(404).json({ error: "Not found" });
  }
});

// =============================
// ✅ TOOL 5: SUMMARY
// =============================
app.get("/summary/:id", (req, res) => {
  const id = parseInt(req.params.id);

  if (db[id]) {
    const data = db[id];
    res.json({
      summary: `Doctor ${data.name} from ${data.hospital} discussed: ${data.notes}`,
    });
  } else {
    res.status(404).json({ error: "Not found" });
  }
});

// =============================
// 🚀 START SERVER
// =============================
app.listen(8000, () => {
  console.log("Server running on http://localhost:8000");
});