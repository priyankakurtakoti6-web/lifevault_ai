const express = require('express');
const router = express.Router();

// Map our app's language codes to the codes the TTS provider expects.
const LANG_MAP = { en: 'en', hi: 'hi', kn: 'kn', ta: 'ta' };

// GET /api/tts?text=...&lang=kn  -> audio/mpeg stream
//
// WHY THIS EXISTS:
// The browser's built-in Web Speech API (speechSynthesis) only speaks a
// language if the *device* has a matching voice installed. Chrome's
// bundled cloud voices cover English and Hindi, but not Kannada or Tamil
// on most desktop setups — and most OSes don't ship kn-IN/ta-IN voices
// either. That's why the assistant sounded fine in English but silently
// produced no audio in Kannada/Tamil: it wasn't a bug in the app logic,
// it was a missing voice on the device.
//
// This route moves speech synthesis to the server, so audio no longer
// depends on what's installed on the visitor's browser/OS — every user
// hears every supported language the same way.
//
// NOTE: this uses Google Translate's public TTS endpoint (the same
// technique the popular open-source `gTTS` library uses). It needs no
// API key or billing account, so the whole prototype still runs with
// zero paid setup — but it is an unofficial endpoint, is rate-limited,
// and can change without notice. For production traffic, swap the
// fetch() below for an official provider that supports kn-IN/ta-IN,
// e.g. Google Cloud Text-to-Speech or Azure Cognitive Services Speech —
// same route contract (text + lang in, audio/mpeg out), so nothing else
// in the app needs to change.
router.get('/', async (req, res) => {
  try {
    const { text, lang } = req.query;
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'text is required' });
    }
    const tl = LANG_MAP[lang] || 'en';

    // The endpoint caps input length per request, so long announcements
    // (e.g. reading out a list of hospitals) are split into speakable
    // chunks and the resulting audio is concatenated.
    const chunks = String(text).match(/.{1,170}(?:[.,!?।]|\s|$)/g) || [String(text)];

    const buffers = [];
    for (const raw of chunks) {
      const chunk = raw.trim();
      if (!chunk) continue;
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${tl}&client=tw-ob`;
      const upstream = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
      });
      if (!upstream.ok) throw new Error(`TTS upstream returned ${upstream.status}`);
      buffers.push(Buffer.from(await upstream.arrayBuffer()));
    }

    if (!buffers.length) return res.status(400).json({ error: 'Nothing to speak.' });

    const audio = Buffer.concat(buffers);
    res.set('Content-Type', 'audio/mpeg');
    res.set('Cache-Control', 'no-store');
    res.send(audio);
  } catch (e) {
    console.error('TTS error:', e.message);
    res.status(502).json({ error: 'Voice synthesis is temporarily unavailable. Please try again.' });
  }
});

module.exports = router;
