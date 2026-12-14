import { Link } from "react-router-dom";

// Página 403: el usuario tiene sesión, pero su rol no le permite ver la página.
function AccesoDenegado() {
    return (
        <section className="pagina-404 text-center">
            <h1>403</h1>
            <h2>Acceso denegado</h2>
            <p>Tu cuenta no tiene permisos para ver esta sección.</p>
            <Link to="/" className="boton">Volver al inicio</Link>
        </section>
    );
}

export default AccesoDenegado;
