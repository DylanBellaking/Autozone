// =====================================================
// COMPONENTE: VideoEmbebido
// =====================================================
// Muestra un video de YouTube dentro de un <iframe> adaptable (ratio 16:9 de Bootstrap).
// Props:
//   url    → enlace normal de YouTube (watch?v=... o youtu.be/...)
//   titulo → texto accesible del iframe y del encabezado
// Si el enlace no es de YouTube, no muestra nada (renderizado condicional).
import { obtenerUrlEmbebida } from "../utils/video";

function VideoEmbebido({ url, titulo }) {
    const urlEmbebida = obtenerUrlEmbebida(url);
    if (!urlEmbebida) return null;
    return (
        <section className="video-embebido container my-5" aria-label={titulo}>
            <h3 className="text-center mb-3">{titulo}</h3>
            <div className="ratio ratio-16x9 shadow rounded overflow-hidden">
                <iframe
                    src={urlEmbebida}
                    title={titulo}
                    loading="lazy"
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        </section>
    );
}

export default VideoEmbebido;
