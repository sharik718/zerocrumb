const express = require('express');
module.exports = function(genAI){
  const router = express.Router();

  // POST /api/ai-donation-help
  router.post('/api/ai-donation-help', async (req, res) => {
    try {
      const message = req.body.message || '';
      if (!genAI) return res.status(500).json({ error: 'AI not configured' });

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are a donation assistant that helps match surplus food to nearby NGOs and needy places.
Given the user's message, provide:
- Whether donation is safe and immediate steps
- Best nearby recipient types (shelter/orphanage/food bank/restaurant donation)
- If pickup is required
- Urgency handling for expiry dates
Be concise and actionable.

User: ${message}
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return res.json({ reply: text });
    } catch (err) {
      console.error('AI donation help error', err);
      return res.status(500).json({ error: 'AI failure' });
    }
  });

  return router;
};
