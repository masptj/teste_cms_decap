import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async ({ locals, url }) => {
  const env = locals.runtime?.env;
  const clientId = env?.GITHUB_CLIENT_ID || import.meta.env.GITHUB_CLIENT_ID;

  if (!clientId) {
    return new Response(
      'GITHUB_CLIENT_ID não configurado nas variáveis do Cloudflare Worker.',
      { status: 500 }
    );
  }

  const state = crypto.randomUUID();
  const redirectUri = `${url.origin}/api/callback`;

  const githubAuthUrl = new URL('https://github.com/login/oauth/authorize');
  githubAuthUrl.searchParams.set('client_id', clientId);
  githubAuthUrl.searchParams.set('redirect_uri', redirectUri);
  githubAuthUrl.searchParams.set('scope', 'repo,user');
  githubAuthUrl.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: githubAuthUrl.toString(),
      'Set-Cookie': `decap_oauth_state=${state}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=600`,
    },
  });
};
