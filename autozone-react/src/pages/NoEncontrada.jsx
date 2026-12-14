import { Link } from "react-router-dom";

// Página que se muestra cuando la ruta no existe (por ejemplo /hola).
function NoEncontrada() {
    return (
        <section className="pagina-404 text-center">
            <h1>404</h1>
            <p>La página que buscas no existe.</p>
            <Link to="/" className="boton">Volver al inicio</Link>
        </section>
    );
}

export default NoEncontrada;
