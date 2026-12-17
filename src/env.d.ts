/// <reference types="astro/client" />

type Runtime = import('@astrojs/cloudflare').Runtime<{
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}>;

declare namespace App {
  interface Locals extends Runtime {}
}
