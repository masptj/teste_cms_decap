import type { APIRoute } from 'astro';

export const prerender = false;

function renderAuthResponse(status: 'success' | 'error', payload: Record<string, unknown>) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const html = `<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8" /><title>Autenticação GitHub</title></head>
  <body>
    <p>Autenticação concluída. Você pode fechar esta janela.</p>
    <script>
      (function () {
        function receiveMessage(e) {
          window.opener.postMessage(${JSON.stringify(message)}, e.origin);
          window.removeEventListener('message', receiveMessage, false);
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>
  </body>
</html>`;

  return new Response(html, {
    status: status === 'success' ? 200 : 400,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Set-Cookie': 'decap_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0',
    },
  });
}

export const GET: APIRoute = async ({ locals, request, url }) => {
  const env = locals.runtime?.env;
  const clientId = env?.GITHUB_CLIENT_ID || import.meta.env.GITHUB_CLIENT_ID;
  const clientSecret = env?.GITHUB_CLIENT_SECRET || import.meta.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return renderAuthResponse('error', {
      message: 'GITHUB_CLIENT_ID ou GITHUB_CLIENT_SECRET não configurados.',
    });
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieHeader = request.headers.get('cookie') || '';
  const storedState = cookieHeader
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith('decap_oauth_state='))
    ?.split('=')[1];

  if (!code || !state || !storedState || state !== storedState) {
    return renderAuthResponse('error', {
      message: 'Parâmetro de autenticação inválido ou expirado.',
    });
  }

  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    const data = (await tokenResponse.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!data.access_token) {
      return renderAuthResponse('error', {
        message: data.error_description || data.error || 'Falha ao obter token do GitHub.',
      });
    }

    return renderAuthResponse('success', {
      token: data.access_token,
      provider: 'github',
    });
  } catch (err) {
    return renderAuthResponse('error', {
      message: err instanceof Error ? err.message : 'Erro inesperado na autenticação.',
    });
  }
};
