import { Link } from "react-router-dom";

// =====================================================
// COMPONENTE: Footer (pie de página)
// =====================================================
// Usa la grilla de Bootstrap: en celular las columnas quedan una debajo de la otra
// (col-12) y desde tablet se ponen lado a lado (col-md-4).
function Footer() {
    const anio = new Date().getFullYear();
    return (
        <footer className="pie-autozone">
            <div className="container">
                <div className="row g-4">
                    <div className="col-12 col-md-4">
                        <p className="logo-autozone mb-2"><span>AUTO</span><strong>ZONE</strong></p>
                        <p className="texto-pie">Vehículos de calidad y atención personalizada. Te asesoramos por teléfono, correo o chat.</p>
                    </div>
                    <div className="col-6 col-md-4">
                        <h3 className="titulo-pie">Navegación</h3>
                        <ul className="list-unstyled">
                            <li><Link to="/vehiculos">Vehículos</Link></li>
                            <li><Link to="/nosotros">Nosotros</Link></li>
                            <li><Link to="/blogs">Blogs</Link></li>
                            <li><Link to="/contacto">Contacto</Link></li>
                        </ul>
                    </div>
                    <div className="col-6 col-md-4">
                        <h3 className="titulo-pie">Contacto</h3>
                        <ul className="list-unstyled texto-pie">
                            <li>Av. Principal 1234, Santiago</li>
                            <li>+56 9 1234 5678</li>
                            <li>contacto@autozone.cl</li>
                        </ul>
                    </div>
                </div>
                <p className="derechos">© {anio} AUTOZONE. Todos los derechos reservados.</p>
            </div>
        </footer>
    );
}

export default Footer;
