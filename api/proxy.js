const axios = require('axios');

module.exports = async (req, res) => {
    const API_KEY = process.env.API_KEY;
    const BASE_URL = 'https://anime.omnifylabs.sbs';

    if (!API_KEY) {
        return res.status(500).json({ error: 'API_KEY belum diatur di Environment Variables Vercel' });
    }

    try {
        const { path, stream_url, ...queryParams } = req.query;

        // 1. Jika permintaan berupa streaming video (mengatasi FORBIDDEN_STREAM)
        if (stream_url) {
            const headers = {
                'User-Agent': 'Mozilla/5.0',
                'Referer': BASE_URL
            };
            if (req.headers.range) {
                headers['Range'] = req.headers.range;
            }

            const videoRes = await axios.get(stream_url, {
                headers,
                responseType: 'stream'
            });

            res.status(videoRes.status);
            if (videoRes.headers['content-type']) res.setHeader('Content-Type', videoRes.headers['content-type']);
            if (videoRes.headers['content-length']) res.setHeader('Content-Length', videoRes.headers['content-length']);
            if (videoRes.headers['content-range']) res.setHeader('Content-Range', videoRes.headers['content-range']);
            if (videoRes.headers['accept-ranges']) res.setHeader('Accept-Ranges', videoRes.headers['accept-ranges']);

            return videoRes.data.pipe(res);
        }

        // 2. Permintaan data JSON API biasa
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
