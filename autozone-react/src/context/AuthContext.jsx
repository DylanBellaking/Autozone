import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { authApi, establecerToken, registrarAlExpirarSesion, renovarSesion } from "../services/api";

// =====================================================
// CONTEXTO DE AUTENTICACIÓN (gestión de sesión en el frontend)
// =====================================================
// Guarda quién tiene la sesión iniciada y lo comparte con toda la app (useAuth()).
//
// ¿Cómo se mantiene la sesión al recargar la página (F5)?
//   - El JWT de acceso vive solo en memoria (se pierde al recargar).
//   - El refresh token vive en una cookie HttpOnly que el navegador guarda y JavaScript no puede leer.
//   - Al cargar la app, si hay indicio de sesión, se llama a POST /api/v1/auth/refresh:
//     el backend valida la cookie y entrega un JWT nuevo + los datos del usuario.
//   - Mientras eso ocurre "cargando" es true, y las rutas protegidas esperan (no expulsan al usuario).
//   - Un temporizador renueva el JWT un minuto antes de que expire.
//
// En localStorage solo se guarda una marca "hay sesión" (sin datos ni tokens) para no llamar
// a /refresh cuando nadie ha iniciado sesión, y para cerrar la sesión en todas las pestañas a la vez.
export const MARCA_SESION = "sesionActivaAUTOZONE";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(() => localStorage.getItem(MARCA_SESION) === "1");
    const temporizador = useRef(null);

    const limpiar = useCallback(() => {
        clearTimeout(temporizador.current);
        establecerToken(null);
        localStorage.removeItem(MARCA_SESION);
        setUsuario(null);
    }, []);

    // Renueva el JWT automáticamente un minuto antes de que expire (así el usuario nunca ve un 401).
    // Se guarda en una ref porque la función se vuelve a programar a sí misma.
    const programarRenovacion = useRef(() => {});
    useEffect(() => {
        programarRenovacion.current = (segundos) => {
            clearTimeout(temporizador.current);
            const milisegundos = Math.max((segundos - 60) * 1000, 10000);
            temporizador.current = setTimeout(() => {
                renovarSesion()
                    .then((datos) => {
                        setUsuario(datos.usuario);
                        programarRenovacion.current(datos.expiraEn);
                    })
                    .catch(limpiar);
            }, milisegundos);
        };
    }, [limpiar]);

    // Aplica una respuesta de login/refresh: guarda el token en memoria y programa la renovación.
    const aplicarSesion = useCallback((datos) => {
        establecerToken(datos.accessToken);
        localStorage.setItem(MARCA_SESION, "1");
        setUsuario(datos.usuario);
        programarRenovacion.current(datos.expiraEn);
        return datos.usuario;
    }, []);

    // Al montar: intenta recuperar la sesión con la cookie (recarga de página).
    useEffect(() => {
        registrarAlExpirarSesion(limpiar);
        if (localStorage.getItem(MARCA_SESION) !== "1") return undefined;
        let activo = true;
        renovarSesion()
            .then((datos) => activo && aplicarSesion(datos))
            .catch(() => activo && limpiar())
            .finally(() => activo && setCargando(false));
        return () => { activo = false; };
    }, [aplicarSesion, limpiar]);

    // Si se cierra sesión en otra pestaña, esta también la cierra.
    useEffect(() => {
        function alCambiarAlmacenamiento(evento) {
            if (evento.key === MARCA_SESION && evento.newValue === null) limpiar();
        }
        window.addEventListener("storage", alCambiarAlmacenamiento);
        return () => window.removeEventListener("storage", alCambiarAlmacenamiento);
    }, [limpiar]);

    useEffect(() => () => clearTimeout(temporizador.current), []);

    const iniciarSesion = useCallback(async (correo, contrasena) => {
        const datos = await authApi.login(correo, contrasena);
        return aplicarSesion(datos);
    }, [aplicarSesion]);

    const cerrarSesion = useCallback(async () => {
        try {
            await authApi.logout();
        } catch {
            // Aunque falle la red, la sesión local se cierra igual.
        }
        limpiar();
    }, [limpiar]);

    const valor = useMemo(() => ({ usuario, cargando, iniciarSesion, cerrarSesion }),
        [usuario, cargando, iniciarSesion, cerrarSesion]);

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
    return contexto;
}
