const express = require('express');
const path = require('path');

const app = express();
const PORT = 3009;

app.use(express.json());

// API Verifikasi PIN (17 Juni 2000)
app.post('/api/verify-pin', (req, res) => {
    const { pin } = req.body;
    const CORRECT_PIN = '170600';

    if (pin === CORRECT_PIN) {
        return res.json({ success: true });
    }
    return res.status(401).json({ 
        success: false, 
        message: 'PIN salah. Coba ingat tanggal spesialmu.' 
    });
});

// API Kirim Pesan Soal ke-5 ke Discord Webhook
app.post('/api/submit-message', async (req, res) => {
    const { message } = req.body;
    const WEBHOOK_URL = 'https://discord.com/api/webhooks/1583899248842379335/AWuDnF-atuFAnT4S9PsRUtZ8ETeRVNBZM5KjObuPKhJKkNeBt8tkVlVPaaIvKfGGbWkk';

    if (!message || !message.trim()) {
        return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong.' });
    }

    try {
        const discordRes = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                content: `💌 **Jawaban Jujur dari Nabiila Rahayu Fithriyyah:**\n>>> ${message.trim()}`,
            }),
        });

        if (!discordRes.ok) {
            return res.status(500).json({ success: false, message: 'Gagal mengirim ke Discord.' });
        }

        return res.json({ success: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
    }
});

// Menyajikan frontend React yang sudah di-build
app.use(express.static(path.join(__dirname, 'client/dist')));

app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});