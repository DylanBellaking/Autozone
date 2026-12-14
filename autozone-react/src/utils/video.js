// Convierte un enlace normal de YouTube (watch?v=... o youtu.be/...) en la URL
// que se puede incrustar en un <iframe>. Devuelve "" si el enlace no es de YouTube.
export function obtenerUrlEmbebida(url) {
    const texto = String(url ?? "").trim();
    const coincidencia = texto.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
    return coincidencia ? `https://www.youtube-nocookie.com/embed/${coincidencia[1]}` : "";
}
