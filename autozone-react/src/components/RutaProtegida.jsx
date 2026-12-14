import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { tienePermiso, tieneRol } from "../utils/permisos";

// =====================================================
// COMPONENTE: RutaProtegida
// =====================================================
// Envuelve una página que necesita permisos.
// Props:
//   permiso  → permiso exigido (ver utils/permisos.js), ej. "verPanel"
//   roles    → alternativa: lista de roles permitidos, ej. ["Admin"]
//   children → la página que se quiere proteger
// Casos:
//   - Se está recuperando la sesión (recarga de página) → muestra "Cargando" (no expulsa).
//   - Sin sesión → va a /login y recuerda a dónde quería ir (state.desde) y qué permiso exige (state.permiso).
//   - Con sesión pero sin permiso → va a /acceso-denegado.
function RutaProtegida({ permiso, roles, children }) {
    const { usuario, cargando } = useAuth();
    const ubicacion = useLocation();

    if (cargando) {
        return <p className="text-center py-5" role="status">Cargando sesión...</p>;
    }
    if (!usuario) {
        return <Navigate to="/login" replace state={{ desde: ubicacion.pathname, permiso, roles }} />;
    }
    const autorizado = (permiso ? tienePermiso(usuario, permiso) : true) && (roles ? tieneRol(usuario, roles) : true);
    if (!autorizado) {
        return <Navigate to="/acceso-denegado" replace />;
    }
    return children;
}

export default RutaProtegida;
