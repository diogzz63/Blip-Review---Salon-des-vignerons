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
    const { prize, device_id = "" } = req.body || {};
    if (!["bottle", "goodie2", "goodie1", "lose"].includes(prize))
      return res.status(400).json({ error: "Invalid prize" });

    const { error } = await supabase.from("spins").insert([{ prize, device_id }]);
    if (error) return res.status(500).json({ error: error.message });

    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
