/* ==========================================================================
   VITRA BACKEND SKELETON (Node.js / Express Architecture)
   Pure static deliverable server framework - ready for scalable expansion.
   ========================================================================== */

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Security Header Middlewares
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
});

// Serve Static Front-End Assets
app.use(express.static(path.join(__dirname, '/')));

// Root Route
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`[VITRA CORE ENGINE] Server active on port ${PORT}`);
});