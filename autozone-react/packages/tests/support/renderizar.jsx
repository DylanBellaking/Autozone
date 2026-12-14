import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../../../src/context/AuthContext";
import { conSesionGuardada } from "./apiFalsa";

// Dibuja un componente dentro del Router y del AuthProvider (como en main.jsx).
// Si se indica "sesion" (un correo), se simula que el navegador ya tenía la cookie de sesión:
// el AuthProvider la recupera llamando a /auth/refresh, igual que al recargar la página.
export function renderizar(ui, { ruta = "/", sesion } = {}) {
    if (sesion) conSesionGuardada(sesion);
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <AuthProvider>{ui}</AuthProvider>
        </MemoryRouter>
    );
}
