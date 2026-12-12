const axios = require('axios');

module.exports = async (req, res) => {
    const API_KEY = process.env.API_KEY;
    const BASE_URL = 'https://anime.omnifylabs.sbs';

    if (!API_KEY) {
        return res.status(500).json({ error: 'API_KEY belum diatur di Environment Variables Vercel' });
    }

    try {
        const { path, ...queryParams } = req.query;
        const cleanPath = Array.isArray(path) ? path.join('/') : (path || '');
        const queryString = new URLSearchParams(queryParams).toString();
        const targetUrl = `${BASE_URL}/${cleanPath}${queryString ? '?' + queryString : ''}`;

        const response = await axios.get(targetUrl, {
            headers: {
                'X-API-Key': API_KEY,
                'User-Agent': 'Mozilla/5.0'
            }
        });

        res.status(200).json(response.data);
    } catch (error) {
        res.status(error.response?.status || 500).json({
            status: 'error',
            message: 'Gagal mengambil data dari OmnifyLabs API',
            detail: error.response?.data || error.message
        });
    }
};
