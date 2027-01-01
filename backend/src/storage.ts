import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
);

export async function savePhoto(file: Buffer) {
  const path = randomUUID() + ".jpg";
  const { error } = await supabase.storage.from("bug-photos").upload(path, file, { contentType: "image/jpeg" });
  if (error) throw error;
  return path;
}
