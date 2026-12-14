import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { tienePermiso } from "../utils/permisos";

// =====================================================
// COMPONENTE: Navbar (menú superior)
// =====================================================
// Props:
//   usuario        → usuario con sesión iniciada (o null si nadie inició sesión)
//   onCerrarSesion → función que entrega App para cerrar la sesión
// Estado:
//   menuAbierto    → en celular, indica si el menú desplegable está abierto
//
// Responsivo con Bootstrap: "navbar-expand-lg" muestra los enlaces en fila en pantallas
// grandes; en pantallas chicas los oculta y aparece el botón ☰ (navbar-toggler).
const enlaces = [
    { ruta: "/", texto: "Inicio" },
    { ruta: "/vehiculos", texto: "Vehículos" },
    { ruta: "/nosotros", texto: "Nosotros" },
    { ruta: "/blogs", texto: "Blogs" },
    { ruta: "/contacto", texto: "Contacto" },
];

function Navbar({ usuario, onCerrarSesion }) {
    const [menuAbierto, setMenuAbierto] = useState(false);
    const cerrarMenu = () => setMenuAbierto(false);

    return (
        <header>
            <nav className="navbar navbar-expand-lg navbar-dark fixed-top menu-autozone" aria-label="Menú principal">
                <div className="container-fluid px-3 px-lg-5">
                    <Link className="navbar-brand logo-autozone" to="/" onClick={cerrarMenu}>
                        <span>AUTO</span><strong>ZONE</strong>
                    </Link>

                    {/* Botón ☰: cambia el estado menuAbierto (true ↔ false) */}
                    <button
                        className="navbar-toggler"
                        type="button"
                        aria-controls="menu-autozone"
                        aria-expanded={menuAbierto}
                        aria-label="Abrir menú"
                        onClick={() => setMenuAbierto(!menuAbierto)}
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    {/* La clase "show" de Bootstrap muestra el menú cuando menuAbierto es true */}
                    <div id="menu-autozone" className={`collapse navbar-collapse ${menuAbierto ? "show" : ""}`}>
                        <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
                            {enlaces.map((enlace) => (
                                <li className="nav-item" key={enlace.ruta}>
                                    {/* NavLink marca automáticamente la página actual con "activo" */}
                                    <NavLink
                                        to={enlace.ruta}
                                        end={enlace.ruta === "/"}
                                        className={({ isActive }) => `nav-link ${isActive ? "activo" : ""}`}
                                        onClick={cerrarMenu}
                                    >
                                        {enlace.texto}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                        {/* Renderizado condicional según si hay sesión iniciada */}
                        <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 zona-sesion">
                            {usuario ? (
                                <>
                                    <span className="saludo-usuario">Hola, {usuario.nombre}</span>
                                    {/* Cada enlace aparece solo si el rol tiene el permiso */}
                                    {tienePermiso(usuario, "verPanel") && (
                                        <Link className="boton-sesion" to="/admin" onClick={cerrarMenu}>
                                            {usuario.tipoUsuario === "Admin" ? "Panel admin" : "Panel ventas"}
                                        </Link>
                                    )}
                                    {tienePermiso(usuario, "verMiCuenta") && (
                                        <Link className="boton-sesion" to="/mi-cuenta" onClick={cerrarMenu}>Mi cuenta</Link>
                                    )}
                                    <button
                                        type="button"
                                        className="boton-sesion"
                                        onClick={() => { cerrarMenu(); onCerrarSesion(); }}
                                    >
                                        Cerrar sesión
                                    </button>
                                </>
                            ) : (
                                <Link className="boton-sesion" to="/login" onClick={cerrarMenu}>♙ Iniciar sesión</Link>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default Navbar;
