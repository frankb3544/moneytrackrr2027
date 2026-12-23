import "../base.css";
import { ComponentType, ReactNode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { GlobalContextProviders } from "../components/_globalContextProviders";

type Wrapper = ComponentType<{ children: ReactNode }>;

// Floot's file routing: pages/_index.tsx is "/", pages/name.tsx is "/name".
const pages = import.meta.glob<{ default: ComponentType }>([
  "../pages/*.tsx",
  "!../pages/*.pageLayout.tsx",
]);
const layouts = import.meta.glob<{ default: Wrapper[] }>("../pages/*.pageLayout.tsx", {
  eager: true,
});

const routes = Object.entries(pages).map(([file, load]) => {
  const name = file.slice("../pages/".length, -".tsx".length);
  const Page = lazy(load);
  const wrappers = layouts[`../pages/${name}.pageLayout.tsx`]?.default ?? [];
  const element = wrappers.reduceRight<ReactNode>(
    (children, Layout) => <Layout>{children}</Layout>,
    <Page />,
  );
  return { path: name === "_index" ? "/" : `/${name}`, element };
});

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <GlobalContextProviders>
      <Suspense fallback={null}>
        <Routes>
          {routes.map((r) => (
            <Route key={r.path} path={r.path} element={r.element} />
          ))}
          <Route path="*" element={<main style={{ padding: "2rem" }}>Page not found</main>} />
        </Routes>
      </Suspense>
    </GlobalContextProviders>
  </BrowserRouter>,
);
