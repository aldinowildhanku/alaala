const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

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

// Menyajikan frontend React yang sudah di-build
app.use(express.static(path.join(__dirname, 'client/dist')));

app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});