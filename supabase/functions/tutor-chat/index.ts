// supabase/functions/tutor-chat/index.ts
// Edge Function do Supabase para o Tutor IA usando Gemini API.
//
// Correções em relação à versão anterior:
// 1. Aceita os campos que o front envia ({ message, lessonTitle,
//    lessonCategory, lessonPhrases }) e também os antigos
//    ({ question, context }). Antes o front mandava "message" e a função
//    lia "question", então a pergunta chegava vazia ao Gemini e o aluno
//    só via a resposta de reserva gerada no navegador.
// 2. Exige aluno logado e aprovado (ou admin), para ninguém de fora
//    consumir a cota do Gemini. O front já manda o JWT automaticamente
//    via sb.functions.invoke quando o aluno está logado.
// 3. Limite simples de perguntas por aluno/dia e tamanho máximo da
//    pergunta. O contador fica em memória: protege contra abuso óbvio,
//    mas reinicia quando a função "dorme". Para limite rígido, guardar
//    a contagem numa tabela.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const MAX_QUESTION_CHARS = 1000;
const MAX_QUESTIONS_PER_DAY = 30;

// userId -> { day: "2026-12-13", count: number }
const usage = new Map<string, { day: string; count: number }>();

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Confirma que quem chama é um aluno aprovado (ou admin).
// Devolve o id do utilizador, ou null se não estiver autorizado.
async function authorizeStudent(req: Request): Promise<string | null> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const authHeader = req.headers.get("Authorization") || "";
  if (!supabaseUrl || !anonKey || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const headers = { apikey: anonKey, Authorization: authHeader };

  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, { headers });
  if (!userRes.ok) return null;
  const user = await userRes.json();
  if (!user?.id) return null;

  // A política RLS deixa cada utilizador ver o próprio perfil.
  const profileRes = await fetch(
    `${supabaseUrl}/rest/v1/profiles?id=eq.${user.id}&select=approved,role`,
    { headers },
  );
  if (!profileRes.ok) return null;
  const profiles = await profileRes.json();
  const profile = Array.isArray(profiles) ? profiles[0] : null;
  if (!profile || (profile.approved !== true && profile.role !== "admin")) {
    return null;
  }
  return user.id as string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const userId = await authorizeStudent(req);
    if (!userId) {
      return jsonResponse(
        { error: "Acesso restrito a alunos aprovados." },
        403,
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const record = usage.get(userId);
    if (record?.day === today && record.count >= MAX_QUESTIONS_PER_DAY) {
      return jsonResponse(
        {
          reply:
            "Você já usou as perguntas do tutor de hoje. Amanhã ele volta — enquanto isso, revise as frases da aula em voz alta. 💪",
        },
        200,
      );
    }

    const body = await req.json();
    const question = String(body.question || body.message || "").trim();
    if (!question) {
      return jsonResponse({ error: "Pergunta vazia." }, 400);
    }
    if (question.length > MAX_QUESTION_CHARS) {
      return jsonResponse(
        { reply: "Pergunta muito longa — tente resumir em uma ou duas frases." },
        200,
      );
    }

    const lessonPhrases = Array.isArray(body.lessonPhrases)
      ? body.lessonPhrases.slice(0, 6).join(" / ")
      : "";
    const context =
      body.context ||
      [
        body.lessonTitle ? `Aula: ${body.lessonTitle}` : "",
        body.lessonCategory ? `Categoria: ${body.lessonCategory}` : "",
        lessonPhrases ? `Frases da aula: ${lessonPhrases}` : "",
      ]
        .filter(Boolean)
        .join(" | ") ||
      "Geral";

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY não configurada nos Secrets do Supabase.");
    }

    const systemPrompt = `Você é o Tutor Oficial da plataforma de inglês FalaFácil Academy.
Responda em português de forma clara, direta, encorajadora e didática, em no máximo 150 palavras.
Fique no tema da aula e do inglês prático; se a dúvida sair do tema, traga de volta com gentileza.
Nunca faça a prova pelo aluno: ajude a entender, com exemplos diferentes dos da prova.
Use formatação HTML simples (<b>, <i>, <br>) para destacar exemplos em inglês e traduções. Não use scripts nem outros elementos HTML.
Contexto atual da aula do aluno: ${context}.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\nDúvida do aluno: ${question}` }],
            },
          ],
          generationConfig: { maxOutputTokens: 600, temperature: 0.6 },
        }),
      },
    );

    const data = await response.json();
    let reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Não consegui formular a resposta agora. Tente reformular sua pergunta.";

    // A resposta entra na página como HTML: deixar só b/i/br.
    reply = reply
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<(?!\/?(b|i|br)\b)[^>]*>/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, "");

    usage.set(userId, {
      day: today,
      count: record?.day === today ? record.count + 1 : 1,
    });

    return jsonResponse({ reply });
  } catch (err) {
    return jsonResponse({ error: (err as Error).message }, 400);
  }
});
