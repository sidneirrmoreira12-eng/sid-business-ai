
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método não permitido."
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Chave de IA não configurada."
    });
  }

  const pergunta = req.body?.message;

  if (
    typeof pergunta !== "string" ||
    !pergunta.trim() ||
    pergunta.length > 3000
  ) {
    return res.status(400).json({
      error: "Envie uma pergunta válida de até 3000 caracteres."
    });
  }

  try {
    const resposta = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "Você é o assistente oficial do $!D BUSINESS AI. Ajude pequenos empreendedores com vendas, marketing, formação de preços, organização e crescimento. Responda em português brasileiro, de forma clara, prática, humana e objetiva. Não invente dados financeiros."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: pergunta.trim() }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800
          }
        })
      }
    );

    const dados = await resposta.json();

    if (!resposta.ok) {
      console.error("Erro Gemini:", resposta.status, dados);
      return res.status(502).json({
        error: "Não foi possível consultar a IA. Verifique o modelo, a chave e os limites da API."
      });
    }

    const texto = dados.candidates?.[0]?.content?.parts
      ?.map(p => p.text || "")
      .join("");

    if (!texto) {
      return res.status(502).json({
        error: "A IA não retornou uma resposta."
      });
    }

    return res.status(200).json({
      answer: texto
    });

  } catch (erro) {
    console.error("Erro no servidor:", erro);
    return res.status(500).json({
      error: "Erro interno ao conversar com a inteligência artificial."
    });
  }
};
