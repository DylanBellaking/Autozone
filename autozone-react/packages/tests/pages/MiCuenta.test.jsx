import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MiCuenta from "../../../src/pages/MiCuenta";
import { agregarSolicitud, agregarUsuario } from "../support/apiFalsa";
import { renderizar } from "../support/renderizar";
import { establecerToken } from "../../../src/services/api";

describe("Página Mi cuenta", () => {
    it("lista solo las solicitudes del usuario con sesión (GET /solicitudes/mias)", async () => {
        const ana = agregarUsuario({ nombre: "Ana", correo: "ana@gmail.com", tipoUsuario: "Cliente" });
        agregarSolicitud({ tipo: "solicitud", usuarioId: ana.id, vehiculo: "2026 Audi A4", mensaje: "Me interesa el Audi" });
        agregarSolicitud({ tipo: "solicitud", usuarioId: 999, vehiculo: "2026 BMW Serie 3", mensaje: "De otra persona" });
        establecerToken(`token-${ana.id}`);
        renderizar(<MiCuenta usuario={{ ...ana, contrasena: undefined }} />);
        expect(await screen.findByText("2026 Audi A4")).toBeInTheDocument();
        expect(screen.queryByText("2026 BMW Serie 3")).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Ir al panel" })).not.toBeInTheDocument();
    });

    it("avisa cuando no hay solicitudes", async () => {
        const ana = agregarUsuario({ nombre: "Ana", correo: "ana@gmail.com", tipoUsuario: "Cliente" });
        establecerToken(`token-${ana.id}`);
        renderizar(<MiCuenta usuario={ana} />);
        expect(await screen.findByText(/Aún no has enviado solicitudes/)).toBeInTheDocument();
    });
});
