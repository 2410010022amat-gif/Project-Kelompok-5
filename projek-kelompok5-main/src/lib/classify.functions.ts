import { createServerFn } from "@tanstack/react-start";

type ClassifyInput = { imageDataUrl: string };

export const classifyWaste = createServerFn({ method: "POST" })
  .inputValidator((data: ClassifyInput) => {
    if (!data?.imageDataUrl || typeof data.imageDataUrl !== "string") {
      throw new Error("imageDataUrl is required");
    }
    if (!data.imageDataUrl.startsWith("data:image/")) {
      throw new Error("imageDataUrl must be a data:image/* base64 URL");
    }
    return data;
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `Anda adalah sistem AI pendeteksi sampah. Klasifikasikan gambar yang diberikan ke dalam salah satu kategori: "organik", "anorganik", atau "bukan_sampah" (jika gambar tidak menunjukkan sampah). 

Definisi:
- organik: sampah yang dapat terurai secara alami (sisa makanan, daun, kulit buah, kayu, kertas basah, dll.)
- anorganik: sampah yang tidak mudah terurai (plastik, kaca, logam, kaleng, styrofoam, kain sintetis, elektronik, dll.)
- bukan_sampah: jika objek bukan sampah

Berikan respons dalam bahasa Indonesia.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: "Klasifikasikan sampah pada gambar ini." },
              { type: "image_url", image_url: { url: data.imageDataUrl } },
            ],
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "report_waste_classification",
              description: "Laporkan hasil klasifikasi sampah",
              parameters: {
                type: "object",
                properties: {
                  category: {
                    type: "string",
                    enum: ["organik", "anorganik", "bukan_sampah"],
                    description: "Kategori sampah",
                  },
                  item_name: {
                    type: "string",
                    description: "Nama objek/sampah yang terdeteksi",
                  },
                  confidence: {
                    type: "number",
                    description: "Tingkat keyakinan 0..1",
                  },
                  reason: {
                    type: "string",
                    description: "Penjelasan singkat mengapa diklasifikasikan demikian",
                  },
                  disposal_tip: {
                    type: "string",
                    description: "Saran cara membuang/mengolah sampah ini",
                  },
                },
                required: ["category", "item_name", "confidence", "reason", "disposal_tip"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "report_waste_classification" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error("Batas permintaan tercapai. Coba lagi sebentar.");
      }
      if (response.status === 402) {
        throw new Error("Kredit AI habis. Tambahkan kredit di Settings → Workspace → Usage.");
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("Gagal memanggil AI gateway");
    }

    const json = await response.json();
    const toolCall = json.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      throw new Error("AI tidak mengembalikan hasil klasifikasi");
    }
    const args = JSON.parse(toolCall.function.arguments);
    return args as {
      category: "organik" | "anorganik" | "bukan_sampah";
      item_name: string;
      confidence: number;
      reason: string;
      disposal_tip: string;
    };
  });
