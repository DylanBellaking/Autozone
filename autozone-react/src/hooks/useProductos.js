import { useEffect, useState } from "react";
import { productosApi } from "../services/api";

// =====================================================
// HOOK PERSONALIZADO: useProductos
// =====================================================
// Carga el catálogo desde el backend (GET /api/v1/productos).
// Devuelve { productos, cargando, error }.
export default function useProductos() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true; // evita actualizar el estado si el componente ya se desmontó
        productosApi.listar()
            .then((lista) => activo && setProductos(lista))
            .catch((e) => activo && setError(e.message))
            .finally(() => activo && setCargando(false));
        return () => { activo = false; };
    }, []);

    return { productos, cargando, error };
}
