import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { ReactNode } from "react";

/** Documento web do Expo Router com metadados necessários para instalar no Safari. */
export default function RootHTML({ children }: { children: ReactNode }) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html lang="pt-BR" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#315C4C" />
        <meta name="description" content="Programa de treino de academia de 30 dias para Yuri." />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Treino Yuri" />
        <link rel="manifest" href="./manifest.json" />
        <link rel="icon" type="image/png" href="./pwa-favicon.png" />
        <link rel="apple-touch-icon" href="./pwa-icon.png" />
        <title>Treino Yuri</title>
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes} style={{ margin: 0, backgroundColor: "#EFE9DF" }}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
