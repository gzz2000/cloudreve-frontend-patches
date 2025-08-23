// Build-time injected by Vite define in vite.config.ts
declare const __ASSETS_NAME__: string | undefined;

export const isProFrontend: boolean = !!__ASSETS_NAME__ && __ASSETS_NAME__.endsWith("-pro");
