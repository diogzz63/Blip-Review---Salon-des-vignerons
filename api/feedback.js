import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);

function cors(res) {
  const allow = process.env.ALLOWED_ORIGINS || "*";
  res.setHeader("Access-Control-Allow-Origin", allow);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const { rating, comment = "", device_id = "" } = req.body || {};
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ error: "Invalid rating" });

    const { error } = await supabase.from("feedbacks").insert([{ rating, comment, device_id }]);
    if (error) return res.status(500).json({ error: error.message });

    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}