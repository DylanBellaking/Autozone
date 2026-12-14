import { Link } from "react-router-dom";

// =====================================================
// PÁGINA: Nosotros
// =====================================================
// Las tarjetas se generan recorriendo un arreglo con .map() en vez de repetir HTML.
const valores = [
    { icono: "🚗", titulo: "Vehículos de calidad", texto: "Seleccionamos vehículos pensando en tu seguridad y satisfacción." },
    { icono: "✓", titulo: "Confianza", texto: "Buscamos entregar un proceso de compra transparente y seguro." },
    { icono: "♙", titulo: "Atención personalizada", texto: "Te acompañamos para encontrar el vehículo adecuado para ti." },
    { icono: "★", titulo: "Experiencia", texto: "Trabajamos para entregar una experiencia de compra moderna y sencilla." },
];

function Nosotros() {
    return (
        <section className="nosotros">
            <div className="nosotros-contenido">
                <div className="nosotros-texto">
                    <p className="nosotros-subtitulo">CONOCE AUTOZONE</p>
                    <h2>Más que vender autos, <span>creamos experiencias.</span></h2>
                    <p>En AUTOZONE nos dedicamos a ofrecer vehículos de calidad para quienes buscan seguridad, confianza y una experiencia diferente al momento de comprar su próximo automóvil.</p>
                    <p>Nuestro objetivo es ayudarte a encontrar el vehículo que mejor se adapte a tus necesidades, entregando atención personalizada y un servicio confiable.</p>
                    <Link to="/vehiculos" className="boton-nosotros">Ver vehículos</Link>
                    <figure className="mt-4">
                        <video controls playsInline preload="metadata" className="w-100 rounded" aria-label="Recorrido por el catálogo y la consulta al vendedor" src="/recorrido.webm" />
                        <figcaption>Recorrido sin audio. Elige un vehículo, abre Ver detalles y completa el formulario para contactar al vendedor.</figcaption>
                    </figure>
                </div>
                <div className="nosotros-tarjetas">
                    {valores.map((valor) => (
                        <div className="tarjeta-nosotros" key={valor.titulo}>
                            <div className="icono-nosotros">{valor.icono}</div>
                            <h3>{valor.titulo}</h3>
                            <p>{valor.texto}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Nosotros;
