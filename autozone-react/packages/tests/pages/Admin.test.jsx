import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Admin from "../../../src/pages/Admin";
import { adminPrueba, vendedorPrueba } from "../support/datosPrueba";
import { agregarSolicitud, agregarUsuario, db } from "../support/apiFalsa";
import { renderizar } from "../support/renderizar";
import { establecerToken } from "../../../src/services/api";

afterEach(() => vi.restoreAllMocks());

// El panel recibe el usuario por props; el token se deja listo como si ya hubiera iniciado sesión.
async function renderAdmin(usuario = adminPrueba) {
    establecerToken(`token-${usuario.id}`);
    renderizar(<Admin usuario={usuario} onCerrarSesion={() => {}} />);
    await screen.findByText((_, el) => el?.dataset?.testid === "cantidad-productos" && el.textContent !== "0");
}

const abrir = (nombre) => fireEvent.click(screen.getByRole("button", { name: nombre }));

describe("Página Admin (rol Admin)", () => {
    it("muestra los contadores del resumen con datos de la API", async () => {
        await renderAdmin();
        expect(screen.getByTestId("cantidad-productos")).toHaveTextContent("4");
        expect(screen.getByTestId("cantidad-usuarios")).toHaveTextContent("1");
        expect(screen.getByTestId("cantidad-solicitudes")).toHaveTextContent("0");
    });

    it("cambia de vista con el menú lateral y lista los productos", async () => {
        await renderAdmin();
        abrir("Productos");
        expect(screen.getByRole("heading", { name: "Productos" })).toBeInTheDocument();
        expect(screen.getAllByRole("row")).toHaveLength(5); // encabezado + 4 productos
    });

    it("no elimina si el usuario cancela la confirmación (MOCK de window.confirm)", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(false);
        await renderAdmin();
        abrir("Productos");
        abrir("Eliminar Audi A4");
        expect(window.confirm).toHaveBeenCalledWith("¿Deseas eliminar Audi A4?");
        expect(db.productos).toHaveLength(4);
    });

    it("elimina el producto cuando el usuario acepta (DELETE /productos/2)", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        await renderAdmin();
        abrir("Productos");
        abrir("Eliminar Audi A4");
        expect(await screen.findByText("Producto eliminado correctamente.")).toBeInTheDocument();
        expect(screen.queryByText("Audi A4")).not.toBeInTheDocument();
        expect(db.productos).toHaveLength(3);
    });

    it("crea un producto nuevo desde el formulario y lo muestra en la tabla", async () => {
        await renderAdmin();
        abrir("Productos");
        abrir("+ Nuevo producto");
        const datos = { "Código": "A005", "Nombre": "Kia Sportage", "Descripción": "SUV familiar y cómodo", "Precio": "20000000", "Stock": "3", "Stock crítico": "1", "Categoría": "SUV", "Ruta de imagen": "/img/auto2.jpg" };
        for (const [etiqueta, valor] of Object.entries(datos)) fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
        abrir("Guardar producto");
        expect(await screen.findByText("Kia Sportage")).toBeInTheDocument();
        expect(db.productos).toHaveLength(5);
        expect(db.llamadas.at(-1)).toMatchObject({ metodo: "POST", ruta: "/productos", cuerpo: { codigo: "A005", precio: 20000000 } });
    });

    it("edita un producto existente (precio)", async () => {
        await renderAdmin();
        abrir("Productos");
        abrir("Editar BMW Serie 3");
        fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "25000000" } });
        abrir("Guardar producto");
        expect(await screen.findByText("$25.000.000")).toBeInTheDocument();
        expect(db.productos.find((p) => p.id === 1).precio).toBe(25000000);
    });

    it("muestra el mensaje del backend si una operación falla", async () => {
        await renderAdmin();
        abrir("Productos");
        abrir("Editar BMW Serie 3");
        fetch.mockResolvedValueOnce({ ok: false, status: 409, text: async () => JSON.stringify({ mensaje: "Ya existe un producto con ese código." }) });
        abrir("Guardar producto");
        expect(await screen.findByRole("alert")).toHaveTextContent("Ya existe un producto con ese código.");
    });

    it("crea un usuario validando el RUN y luego lo puede editar", async () => {
        await renderAdmin();
        abrir("Usuarios");
        abrir("+ Nuevo usuario");
        const datos = { "RUN": "12.345.678-9", "Nombre": "Pedro", "Apellidos": "Soto Díaz", "Correo electrónico": "pedro@gmail.com", "Tipo de usuario": "Vendedor", "Región": "Biobío" };
        for (const [etiqueta, valor] of Object.entries(datos)) fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
        abrir("Guardar usuario");
        expect(screen.getByText("El dígito verificador del RUN no es correcto.")).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("RUN"), { target: { value: "11.111.111-1" } });
        abrir("Guardar usuario");
        expect(await screen.findByText("pedro@gmail.com")).toBeInTheDocument();
        expect(db.usuarios).toHaveLength(2);
        expect(db.llamadas.at(-1).cuerpo.fechaNacimiento).toBeNull(); // campos vacíos viajan como null

        abrir("Editar pedro@gmail.com");
        fireEvent.change(screen.getByLabelText("Tipo de usuario"), { target: { value: "Cliente" } });
        abrir("Guardar usuario");
        expect(await screen.findByText("Usuario actualizado correctamente.")).toBeInTheDocument();
        expect(db.usuarios.find((u) => u.correo === "pedro@gmail.com").tipoUsuario).toBe("Cliente");
    });

    it("no permite que el administrador conectado se elimine a sí mismo", async () => {
        await renderAdmin();
        abrir("Usuarios");
        expect(screen.getByRole("button", { name: "Eliminar admin@duoc.cl" })).toBeDisabled();
    });

    it("elimina un usuario cuando se confirma", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        agregarUsuario({ run: "11111111-1", nombre: "Luis", apellidos: "Mora", correo: "luis@gmail.com", tipoUsuario: "Cliente" });
        await renderAdmin();
        abrir("Usuarios");
        abrir("Eliminar luis@gmail.com");
        expect(await screen.findByText("Usuario eliminado correctamente.")).toBeInTheDocument();
        expect(screen.queryByText("luis@gmail.com")).not.toBeInTheDocument();
        expect(db.usuarios).toHaveLength(1);
    });

    it("muestra las solicitudes de contacto y permite marcarlas como atendidas", async () => {
        agregarSolicitud({ tipo: "solicitud", nombre: "Juan", correo: "juan@gmail.com", telefono: "912345678", vehiculo: "2026 BMW Serie 3", financiamiento: true, mensaje: "Me interesa" });
        await renderAdmin();
        expect(screen.getByTestId("cantidad-solicitudes")).toHaveTextContent("1");
        abrir("Solicitudes (1)");
        expect(screen.getByText("2026 BMW Serie 3")).toBeInTheDocument();
        expect(screen.getByText("Sí")).toBeInTheDocument();
        abrir("Cambiar estado de Juan: Pendiente");
        expect(await screen.findByRole("button", { name: "Cambiar estado de Juan: Atendida" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Solicitudes (0)" })).toBeInTheDocument();
        expect(db.solicitudes[0].estado).toBe("Atendida");
    });

    it("indica cuando todavía no hay solicitudes", async () => {
        await renderAdmin();
        abrir("Solicitudes (0)");
        expect(screen.getByText("Todavía no hay solicitudes de contacto.")).toBeInTheDocument();
    });
});

describe("Página Admin (rol Vendedor: interfaz restringida)", () => {
    it("no muestra el menú Usuarios ni pide la lista de usuarios a la API", async () => {
        agregarUsuario({ ...vendedorPrueba });
        await renderAdmin(vendedorPrueba);
        expect(screen.getByRole("heading", { name: "Panel de ventas" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Usuarios" })).not.toBeInTheDocument();
        expect(db.llamadas.some((l) => l.ruta === "/usuarios")).toBe(false);
    });

    it("ve los productos en solo lectura (sin crear, editar ni eliminar)", async () => {
        agregarUsuario({ ...vendedorPrueba });
        await renderAdmin(vendedorPrueba);
        abrir("Productos");
        expect(screen.queryByRole("button", { name: "+ Nuevo producto" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Editar|Eliminar/ })).not.toBeInTheDocument();
        expect(within(screen.getByRole("table")).queryByText("Acciones")).not.toBeInTheDocument();
    });

    it("puede atender solicitudes pero no eliminarlas", async () => {
        agregarUsuario({ ...vendedorPrueba });
        agregarSolicitud({ tipo: "contacto", nombre: "Rosa", correo: "rosa@gmail.com", asunto: "Horario", mensaje: "Hola" });
        await renderAdmin(vendedorPrueba);
        abrir("Solicitudes (1)");
        expect(screen.queryByRole("button", { name: "Eliminar solicitud de Rosa" })).not.toBeInTheDocument();
        abrir("Cambiar estado de Rosa: Pendiente");
        expect(await screen.findByRole("button", { name: "Cambiar estado de Rosa: Atendida" })).toBeInTheDocument();
    });
});
