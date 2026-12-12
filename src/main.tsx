// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router";
import MainLayout from "./layouts/MainLayout.tsx";
import DestinationsPage from "./pages/DestinationsPage.tsx";
import NewDestinationPage from "./pages/NewDestinationPage.tsx";
import DestinationDetailPage from "./pages/DestinationDetailPage.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";
import TripProvider from "./context/TripContext.tsx";

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <DestinationsPage /> },
      { path: "/destination/new", element: <NewDestinationPage /> },
      { path: "/destination/:id", element: <DestinationDetailPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TripProvider>
      <RouterProvider router={router} />
    </TripProvider>
  </StrictMode>
);
