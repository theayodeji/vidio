import { createBrowserRouter, Navigate } from "react-router-dom";
import Compress from "@/pages/Compress";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Compress />,
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
