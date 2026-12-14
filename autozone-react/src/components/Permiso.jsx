import { useAuth } from "../context/AuthContext";
import { tienePermiso } from "../utils/permisos";

// =====================================================
// COMPONENTE: Permiso
// =====================================================
// Muestra su contenido solo si el usuario tiene el permiso indicado.
// Ejemplo: <Permiso nombre="gestionarProductos"><button>+ Nuevo producto</button></Permiso>
// "alternativa" (opcional) se muestra cuando NO tiene el permiso.
function Permiso({ nombre, alternativa = null, children }) {
    const { usuario } = useAuth();
    return tienePermiso(usuario, nombre) ? children : alternativa;
}

export default Permiso;
