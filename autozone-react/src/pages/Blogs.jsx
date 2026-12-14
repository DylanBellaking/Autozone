import { useState } from "react";
import blogs from "../data/blogs";

// =====================================================
// PÁGINA: Blogs
// =====================================================
// Estado: articuloAbierto → artículo que se está leyendo (null = ninguno).
function Blogs() {
    const [articuloAbierto, setArticuloAbierto] = useState(null);

    return (
        <section className="blogs">
            <div className="blogs-titulo">
                <p>BLOG AUTOZONE</p>
                <h2>Noticias y datos curiosos</h2>
                <span>Descubre información interesante sobre vehículos, conducción y tecnología automotriz.</span>
            </div>

            <div className="container">
                <div className="row g-4 justify-content-center">
                    {blogs.map((blog) => (
                        <div className="col-12 col-md-6 col-xl-5" key={blog.id}>
                            <article className="tarjeta-blog h-100">
                                <div className="imagen-blog"><img src={blog.imagen} alt={blog.alt} /></div>
                                <div className="contenido-blog">
                                    <p className="categoria-blog">{blog.categoria}</p>
                                    <h3>{blog.titulo}</h3>
                                    <p>{blog.resumen}</p>
                                    <button type="button" className="boton-blog" onClick={() => setArticuloAbierto(blog)}>Leer artículo</button>
                                </div>
                            </article>
                        </div>
                    ))}
                </div>
            </div>

            {articuloAbierto && (
                <section className="detalle-blog abierta" role="dialog" aria-modal="true" aria-label={articuloAbierto.titulo}>
                    <div className="detalle-blog-contenedor">
                        <button type="button" className="cerrar-blog" aria-label="Cerrar" onClick={() => setArticuloAbierto(null)}>×</button>
                        <img src={articuloAbierto.imagen} alt={articuloAbierto.alt} />
                        <div className="detalle-blog-contenido">
                            <p className="categoria-blog">{articuloAbierto.categoria}</p>
                            <h2>{articuloAbierto.titulo}</h2>
                            {articuloAbierto.parrafos.map((parrafo) => <p key={parrafo.slice(0, 20)}>{parrafo}</p>)}
                            <button type="button" className="boton-blog" onClick={() => setArticuloAbierto(null)}>Volver a blogs</button>
                        </div>
                    </div>
                </section>
            )}
        </section>
    );
}

export default Blogs;
