import { BrowserRouter, Route, Routes } from "react-router";
import TripProvider from "./context/TripContext";
import MainLayout from "./layouts/MainLayout";
import DestinationsPage from "./pages/DestinationsPage";
import NewDestinationPage from "./pages/NewDestinationPage";
import DestinationDetailPage from "./pages/DestinationDetailPage";
import NotFoundPage from "./pages/NotFoundPage";

export function App() {
  return (
    <TripProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DestinationsPage />} />
            <Route path="/destination/new" element={<NewDestinationPage />} />
            <Route path="/destination/:id" element={<DestinationDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TripProvider>
  );
}

export default App;