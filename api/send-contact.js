export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const { name, phone, email, industry } = request.body || {};
  if (!name || !phone || !email || !industry) {
    return response.status(400).json({ error: "Missing contact fields" });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;9004999377
  if (!botToken || !chatId) {
    return response.status(503).json({
      error: "Telegram environment variables are not configured"
    });
  }

  const text = [
    "New Digi-Dex contact",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Industry: ${industry}`
  ].join("\n");

  try {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          disable_web_page_preview: true
        })
      }
    );

    const result = await telegramResponse.json();
    if (!telegramResponse.ok) {
      console.error("Telegram API error", result);
      return response.status(502).json({ error: "Telegram delivery failed" });
    }

    return response.status(200).json({ success: true });
  } catch (error) {
    console.error("Telegram request failed", error);
    return response.status(502).json({ error: "Telegram delivery failed" });
  }
}
