import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import Landing from "./pages/Landing";

export const render = () =>
  renderToString(
    <QueryClientProvider client={new QueryClient()}>
      <StaticRouter location="/">
        <Landing />
      </StaticRouter>
    </QueryClientProvider>
  );