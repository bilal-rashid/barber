import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ShopsProvider } from "./context/ShopsContext";
import Layout from "./components/Layout";
import ShopListPage from "./pages/ShopListPage";
import ShopDetailPage from "./pages/ShopDetailPage";

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <ShopListPage /> },
      { path: "/shop/:id", element: <ShopDetailPage /> },
    ],
  },
]);

export default function App() {
  return (
    <ShopsProvider>
      <RouterProvider router={router} />
    </ShopsProvider>
  );
}
