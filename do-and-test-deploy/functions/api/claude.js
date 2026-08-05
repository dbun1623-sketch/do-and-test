// functions/api/claude.js
// Cloudflare Pages Function — chạy tự động trên máy chủ Cloudflare (không phải máy bạn).
// Giữ ANTHROPIC_API_KEY bí mật ở đây, web chỉ gọi vào /api/claude, không bao giờ thấy key.
//
// Cách cấu hình API key: vào Cloudflare Dashboard của project này
// → Settings → Environment variables → thêm biến ANTHROPIC_API_KEY (Production) → Save → Redeploy.

export async function onRequestPost(context) {
    const { request, env } = context;

    const apiKey = env.ANTHROPIC_API_KEY;
    if (!apiKey) {
        return new Response(
            JSON.stringify({ error: 'Server chưa được cấu hình ANTHROPIC_API_KEY. Vào Cloudflare Dashboard > Settings > Environment variables để thêm.' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }

    let bodyText;
    try {
        bodyText = await request.text();
    } catch (e) {
        return new Response(JSON.stringify({ error: 'Yêu cầu không hợp lệ.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    let upstream;
    try {
        upstream = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: bodyText
        });
    } catch (e) {
        return new Response(JSON.stringify({ error: 'Không gọi được tới Anthropic API: ' + e.message }), { status: 502, headers: { 'Content-Type': 'application/json' } });
    }

    const respBody = await upstream.text();
    return new Response(respBody, {
        status: upstream.status,
        headers: { 'Content-Type': 'application/json' }
    });
}

// Trả lời preflight CORS (phòng khi cần gọi từ domain khác)
export async function onRequestOptions() {
    return new Response(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        }
    });
}
