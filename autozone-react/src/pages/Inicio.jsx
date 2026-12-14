import { Link, useNavigate } from "react-router-dom";
import useProductos from "../hooks/useProductos";
import TarjetaVehiculo from "../components/TarjetaVehiculo";

// =====================================================
// PÁGINA: Inicio
// =====================================================
// Portada + 3 vehículos destacados. Reutiliza el componente TarjetaVehiculo:
// aquí sus botones llevan a /vehiculos?auto=id (detalle) o ?auto=id&contacto=1 (contacto).
function Inicio() {
    const navigate = useNavigate();
    // Los vehículos vienen del backend (GET /api/v1/productos)
    const { productos, cargando, error } = useProductos();
    const destacados = productos.slice(0, 3);

    return (
        <>
            <section className="principal">
                <div className="contenido">
                    <p className="subtitulo">TU PRÓXIMO AUTO TE ESPERA</p>
                    <h1>Conduce tus <span>sueños</span></h1>
                    <p className="descripcion">Encuentra el auto perfecto para ti, con la mejor calidad, seguridad y al mejor precio.</p>
                    <Link to="/vehiculos" className="boton">Ver vehículos</Link>
                </div>
            </section>

            <section className="destacados container py-5">
                <div className="vehiculos-titulo">
                    <p>DESTACADOS</p>
                    <h2>Autos nuevos recomendados</h2>
                </div>
                {/* Grilla responsiva de Bootstrap: 1 columna en celular, 2 en tablet, 3 en escritorio */}
                {cargando && <p className="text-center" role="status">Cargando vehículos...</p>}
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                <div className="row g-4">
                    {destacados.map((producto) => (
                        <div className="col-12 col-md-6 col-lg-4" key={producto.id}>
                            <TarjetaVehiculo producto={producto}
                                onVerDetalle={(p) => navigate(`/vehiculos?auto=${p.id}`)}
                                onContactar={(p) => navigate(`/vehiculos?auto=${p.id}&contacto=1`)} />
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
}

export default Inicio;
