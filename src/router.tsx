import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { KeepAwake } from '@capacitor-community/keep-awake';

// Função para manter a tela sempre acesa no tablet
if (typeof window !== 'undefined') {
  const keepScreenOn = async () => {
    await KeepAwake.keepAwake(); // <-- O nome correto da função é este!
  };
  keepScreenOn();
}

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};