import { Navigate } from "react-router-dom";

export function ClientesFielesPage() {
  return <Navigate to="/productos?filtro=fieles" replace />;
}
