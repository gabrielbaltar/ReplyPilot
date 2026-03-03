import { getSupabaseClient, supabaseStatus } from "./supabaseClient";
import { isDemo } from "../config";

export type Review = {
  id: string;
  rating: number;
  author: string;
  text: string;
  unit: string;
  channel: string;
  status: "Não respondido" | "Rascunho" | "Aprovado" | "Publicado" | "Falhou";
  date: string;
};

const demoReviews: Review[] = [
  { id: "1", rating: 5, author: "Marina L.", text: "Excelente atendimento", unit: "Unidade Centro", channel: "Google", status: "Publicado", date: "2026-03-02" },
  { id: "2", rating: 2, author: "João P.", text: "Demora na fila", unit: "Unidade Norte", channel: "Google", status: "Rascunho", date: "2026-03-02" },
  { id: "3", rating: 4, author: "Paula", text: "Médicos atenciosos", unit: "Unidade Sul", channel: "Google", status: "Aprovado", date: "2026-03-01" },
];

export async function listReviews(): Promise<Review[]> {
  if (isDemo) return demoReviews;
  const supabase = getSupabaseClient();
  if (!supabase) return demoReviews;
  const { data, error } = await supabase.from("reviews").select("*");
  if (error) {
    console.error(error);
    return demoReviews;
  }
  return (data as Review[]) || [];
}

export async function generateResponses(ids: string[]) {
  // placeholder: would call OpenAI and persist drafts
  return ids.map((id) => ({ id, draft: `Resposta gerada para review ${id}` }));
}

export async function approveReviews(ids: string[]) {
  if (isDemo) return true;
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  const { error } = await supabase.from("reviews").update({ status: "Aprovado" }).in("id", ids);
  if (error) console.error(error);
  return !error;
}

export async function publishReviews(ids: string[]) {
  // would call Google Business Profile API to post responses
  return ids.map((id) => ({ id, status: "Publicado" }));
}

export const apiStatus = supabaseStatus;
