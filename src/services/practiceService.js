import { supabase } from "../lib/supabase";

export async function getPractices() {
  const { data, error } = await supabase
    .from("practices")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) throw error;

  return data ?? [];
}

export async function getSubPractices(practiceId) {
  if (!practiceId) return [];

  const { data, error } = await supabase
    .from("sub_practices")
    .select("id, name")
    .eq("practice_id", practiceId)
    .order("name", { ascending: true });

  if (error) throw error;

  return data ?? [];
}