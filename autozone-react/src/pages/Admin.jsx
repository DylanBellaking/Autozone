import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { panelApi, productosApi, solicitudesApi, usuariosApi } from "../services/api";
import { tienePermiso } from "../utils/permisos";
import FormularioProducto from "../components/admin/FormularioProducto";
import TablaProductos from "../components/admin/TablaProductos";
import FormularioUsuario from "../components/admin/FormularioUsuario";
import TablaUsuarios from "../components/admin/TablaUsuarios";
import TablaSolicitudes from "../components/admin/TablaSolicitudes";

// =====================================================
// PÁGINA: Admin (panel de administración / ventas)
// =====================================================
// La usan dos roles, y cada uno ve solo lo que le corresponde (utils/permisos.js):
//   Admin    → Inicio, Productos (CRUD), Usuarios (CRUD) y Solicitudes (atender y eliminar)
//   Vendedor → Inicio, Productos (solo lectura) y Solicitudes (atender)
// Todos los datos vienen de la API REST; cada acción llama al backend y luego actualiza el estado.
// Props:
//   usuario        → usuario con sesión
//   onCerrarSesion → cierra la sesión
// Estado:
//   vista              → "inicio", "productos", "usuarios" o "solicitudes"
//   productoEditando   → undefined = formulario cerrado, null = nuevo, objeto = editar
//   usuarioEditando    → igual que productoEditando, para usuarios
function Admin({ usuario, onCerrarSesion }) {
    const puedeGestionarProductos = tienePermiso(usuario, "gestionarProductos");
    const puedeGestionarUsuarios = tienePermiso(usuario, "gestionarUsuarios");
    const puedeEliminarSolicitudes = tienePermiso(usuario, "eliminarSolicitudes");

    const [vista, setVista] = useState("inicio");
    const [productos, setProductos] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [mensajes, setMensajes] = useState([]);
    const [resumen, setResumen] = useState({ productos: 0, usuarios: 0, solicitudesPendientes: 0, productosStockCritico: 0 });
    const [productoEditando, setProductoEditando] = useState(undefined);
    const [usuarioEditando, setUsuarioEditando] = useState(undefined);
    const [aviso, setAviso] = useState({ tipo: "", texto: "" });
    const [cargando, setCargando] = useState(true);
    const pendientes = mensajes.filter((m) => m.estado !== "Atendida").length;

    // Carga inicial: cada rol pide solo lo que puede ver (un Vendedor no pide /usuarios).
    useEffect(() => {
        let activo = true;
        Promise.all([
            productosApi.listar(),
            solicitudesApi.listar(),
            panelApi.resumen(),
            puedeGestionarUsuarios ? usuariosApi.listar() : Promise.resolve([]),
        ])
            .then(([listaProductos, listaMensajes, datosResumen, listaUsuarios]) => {
                if (!activo) return;
                setProductos(listaProductos);
                setMensajes(listaMensajes);
                setResumen(datosResumen);
                setUsuarios(listaUsuarios);
            })
            .catch((error) => activo && setAviso({ tipo: "danger", texto: error.message }))
            .finally(() => activo && setCargando(false));
        return () => { activo = false; };
    }, [puedeGestionarUsuarios]);

    const exito = (texto) => setAviso({ tipo: "success", texto });
    const fallo = (error) => setAviso({ tipo: "danger", texto: error.message });

    // ---------- Solicitudes ----------
    async function cambiarEstado(mensaje) {
        try {
            const actualizado = await solicitudesApi.cambiarEstado(mensaje.id, mensaje.estado === "Atendida" ? "Pendiente" : "Atendida");
            setMensajes((lista) => lista.map((m) => (m.id === actualizado.id ? actualizado : m)));
        } catch (error) { fallo(error); }
    }

    async function eliminarSolicitud(mensaje) {
        if (!window.confirm(`¿Deseas eliminar la solicitud de ${mensaje.nombre}?`)) return;
        try {
            await solicitudesApi.eliminar(mensaje.id);
            setMensajes((lista) => lista.filter((m) => m.id !== mensaje.id));
            exito("Solicitud eliminada correctamente.");
        } catch (error) { fallo(error); }
    }

    // ---------- Productos ----------
    async function guardarProducto(datos) {
        try {
            if (productoEditando) {
                const actualizado = await productosApi.actualizar(productoEditando.id, { ...productoEditando, ...datos });
                setProductos((lista) => lista.map((p) => (p.id === actualizado.id ? actualizado : p)));
                exito("Producto actualizado correctamente.");
            } else {
                const nuevo = await productosApi.crear(datos);
                setProductos((lista) => [...lista, nuevo]);
                exito("Producto creado correctamente.");
            }
            setProductoEditando(undefined);
        } catch (error) { fallo(error); }
    }

    async function eliminarProducto(producto) {
        if (!window.confirm(`¿Deseas eliminar ${producto.nombre}?`)) return;
        try {
            await productosApi.eliminar(producto.id);
            setProductos((lista) => lista.filter((p) => p.id !== producto.id));
            exito("Producto eliminado correctamente.");
        } catch (error) { fallo(error); }
    }

    // ---------- Usuarios ----------
    async function guardarUsuario(datos) {
        // Los campos vacíos viajan como null (por ejemplo, la fecha de nacimiento).
        const cuerpo = Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, v === "" ? null : v]));
        try {
            if (usuarioEditando) {
                const actualizado = await usuariosApi.actualizar(usuarioEditando.id, cuerpo);
                setUsuarios((lista) => lista.map((u) => (u.id === actualizado.id ? actualizado : u)));
                exito("Usuario actualizado correctamente.");
            } else {
                const nuevo = await usuariosApi.crear(cuerpo);
                setUsuarios((lista) => [...lista, nuevo]);
                exito("Usuario creado correctamente. Contraseña inicial: 123456");
            }
            setUsuarioEditando(undefined);
        } catch (error) { fallo(error); }
    }

    async function eliminarUsuario(u) {
        if (!window.confirm(`¿Deseas eliminar al usuario ${u.nombre} ${u.apellidos || ""}?`.replace(" ?", "?"))) return;
        try {
            await usuariosApi.eliminar(u.id);
            setUsuarios((lista) => lista.filter((x) => x.id !== u.id));
            exito("Usuario eliminado correctamente.");
        } catch (error) { fallo(error); }
    }

    // El menú se arma según los permisos del rol.
    const menu = [
        { id: "inicio", texto: "Inicio" },
        { id: "productos", texto: "Productos" },
        puedeGestionarUsuarios && { id: "usuarios", texto: "Usuarios" },
        { id: "solicitudes", texto: `Solicitudes (${pendientes})` },
    ].filter(Boolean);

    const titulo = puedeGestionarUsuarios ? "ADMINISTRACIÓN" : "VENTAS";

    return (
        <section className="admin-panel">
            <div className="admin-contenedor">
                <aside className="admin-sidebar">
                    <div className="admin-sidebar-logo"><span>AUTO</span> ZONE</div>
                    <p className="admin-sidebar-titulo">{titulo}</p>
                    <nav className="admin-nav" aria-label="Menú del panel">
                        {menu.map((item) => (
                            <button key={item.id} type="button" className={`admin-nav-link ${vista === item.id ? "activo" : ""}`}
                                aria-current={vista === item.id ? "page" : undefined} onClick={() => { setVista(item.id); setAviso({ tipo: "", texto: "" }); }}>
                                <span>{item.texto}</span>
                            </button>
                        ))}
                    </nav>
                    <div className="admin-sidebar-abajo">
                        <Link to="/vehiculos" className="admin-volver">← Volver a la tienda</Link>
                    </div>
                </aside>

                <main className="admin-contenido">
                    <header className="admin-header">
                        <div>
                            <p className="admin-superior">AUTOZONE / {titulo}</p>
                            <h1>{puedeGestionarUsuarios ? "Panel de administración" : "Panel de ventas"}</h1>
                        </div>
                        <button type="button" className="admin-salir" onClick={onCerrarSesion}>Cerrar sesión</button>
                    </header>

                    {aviso.texto && <div className={`alert alert-${aviso.tipo} alert-dismissible`} role={aviso.tipo === "danger" ? "alert" : "status"}>{aviso.texto}
                        <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={() => setAviso({ tipo: "", texto: "" })}></button></div>}
                    {cargando && <p role="status">Cargando datos...</p>}

                    {vista === "inicio" && (
                        <section className="admin-vista">
                            <div className="admin-bienvenida"><p>Bienvenido, {usuario.nombre} ({usuario.tipoUsuario}), al sistema de {titulo.toLowerCase()} de AUTOZONE.</p></div>
                            <div className="admin-resumen">
                                <div className="admin-resumen-item">
                                    <span className="admin-resumen-titulo">PRODUCTOS</span>
                                    <strong data-testid="cantidad-productos">{productos.length}</strong>
                                    <span className="admin-resumen-descripcion">Vehículos registrados ({resumen.productosStockCritico} con stock crítico)</span>
                                </div>
                                <div className="admin-resumen-item">
                                    <span className="admin-resumen-titulo">USUARIOS</span>
                                    <strong data-testid="cantidad-usuarios">{puedeGestionarUsuarios ? usuarios.length : resumen.usuarios}</strong>
                                    <span className="admin-resumen-descripcion">Usuarios registrados</span>
                                </div>
                                <div className="admin-resumen-item">
                                    <span className="admin-resumen-titulo">SOLICITUDES</span>
                                    <strong data-testid="cantidad-solicitudes">{pendientes}</strong>
                                    <span className="admin-resumen-descripcion">Clientes por contactar</span>
                                </div>
                            </div>
                            <div className="admin-informacion">
                                <p className="admin-informacion-titulo">Gestión de AUTOZONE</p>
                                <p>{puedeGestionarUsuarios
                                    ? "Desde este panel podrás administrar los productos, los usuarios y las solicitudes de contacto de los clientes."
                                    : "Desde este panel puedes revisar el catálogo y atender las solicitudes de contacto de los clientes."}</p>
                            </div>
                        </section>
                    )}

                    {vista === "productos" && (
                        <section className="admin-vista">
                            <div className="admin-vista-header">
                                <div><p className="admin-superior">{titulo}</p><h2>Productos</h2></div>
                                {/* Solo el Admin ve el botón de crear */}
                                {puedeGestionarProductos && (
                                    <button type="button" className="boton-admin-principal" onClick={() => setProductoEditando(null)}>+ Nuevo producto</button>
                                )}
                            </div>
                            <p className="admin-descripcion">
                                {puedeGestionarProductos ? "Administra los vehículos disponibles en la tienda." : "Catálogo y stock disponible (solo lectura)."}
                            </p>
                            {puedeGestionarProductos && productoEditando !== undefined && (
                                // key: obliga a React a crear el formulario de nuevo al cambiar de producto
                                <FormularioProducto key={productoEditando?.id || "nuevo"} productoInicial={productoEditando}
                                    onGuardar={guardarProducto} onCancelar={() => setProductoEditando(undefined)} />
                            )}
                            <TablaProductos productos={productos}
                                onEditar={puedeGestionarProductos ? setProductoEditando : undefined}
                                onEliminar={puedeGestionarProductos ? eliminarProducto : undefined} />
                        </section>
                    )}

                    {vista === "usuarios" && puedeGestionarUsuarios && (
                        <section className="admin-vista">
                            <div className="admin-vista-header">
                                <div><p className="admin-superior">ADMINISTRACIÓN</p><h2>Usuarios</h2></div>
                                <button type="button" className="boton-admin-principal" onClick={() => setUsuarioEditando(null)}>+ Nuevo usuario</button>
                            </div>
                            <p className="admin-descripcion">Administra los usuarios y sus roles dentro del sistema.</p>
                            {usuarioEditando !== undefined && (
                                <FormularioUsuario key={usuarioEditando?.id || "nuevo"} usuarioInicial={usuarioEditando} usuarios={usuarios}
                                    onGuardar={guardarUsuario} onCancelar={() => setUsuarioEditando(undefined)} />
                            )}
                            <TablaUsuarios usuarios={usuarios} usuarioActualId={usuario.id} onEditar={setUsuarioEditando} onEliminar={eliminarUsuario} />
                        </section>
                    )}

                    {vista === "solicitudes" && (
                        <section className="admin-vista">
                            <div className="admin-vista-header">
                                <div><p className="admin-superior">VENTAS</p><h2>Solicitudes de contacto</h2></div>
                            </div>
                            <p className="admin-descripcion">Clientes que pidieron que un vendedor los contacte. Márcalas como atendidas al llamarlos o escribirles.</p>
                            <TablaSolicitudes mensajes={mensajes} onCambiarEstado={cambiarEstado}
                                onEliminar={puedeEliminarSolicitudes ? eliminarSolicitud : undefined} />
                        </section>
                    )}
                </main>
            </div>
        </section>
    );
}

export default Admin;
