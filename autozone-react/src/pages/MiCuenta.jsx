import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { solicitudesApi } from "../services/api";
import { tienePermiso } from "../utils/permisos";

// =====================================================
// PÁGINA: Mi cuenta (cualquier usuario con sesión)
// =====================================================
// Muestra los datos de la cuenta y las solicitudes que el usuario envió con su sesión
// (GET /api/v1/solicitudes/mias: el backend usa el id que viene dentro del JWT,
// así nadie puede pedir las solicitudes de otra persona).
function formatearFecha(iso) {
    return new Date(iso).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
}

function MiCuenta({ usuario }) {
    const [solicitudes, setSolicitudes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;
        solicitudesApi.mias()
            .then((lista) => activo && setSolicitudes(lista))
            .catch((e) => activo && setError(e.message))
            .finally(() => activo && setCargando(false));
        return () => { activo = false; };
    }, []);

    return (
        <section className="container py-5 mi-cuenta">
            <div className="vehiculos-titulo">
                <p>MI CUENTA</p>
                <h2>Hola, {usuario.nombre}</h2>
                <span>{usuario.correo} · Rol: {usuario.tipoUsuario}</span>
            </div>

            {tienePermiso(usuario, "verPanel") && (
                <p className="text-center"><Link to="/admin" className="boton">Ir al panel</Link></p>
            )}

            <h3 className="mt-4">Mis solicitudes</h3>
            {cargando && <p role="status">Cargando...</p>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {!cargando && !error && solicitudes.length === 0 && (
                <p>Aún no has enviado solicitudes. <Link to="/vehiculos">Revisa nuestros vehículos</Link>.</p>
            )}
            {solicitudes.length > 0 && (
                <div className="table-responsive tabla-autozone">
                    <table className="table table-dark table-hover align-middle mb-0">
                        <thead>
                            <tr><th>Fecha</th><th>Vehículo / Asunto</th><th>Mensaje</th><th>Estado</th></tr>
                        </thead>
                        <tbody>
                            {solicitudes.map((s) => (
                                <tr key={s.id}>
                                    <td className="text-nowrap">{formatearFecha(s.fecha)}</td>
                                    <td>{s.tipo === "solicitud" ? s.vehiculo : `Contacto: ${s.asunto}`}</td>
                                    <td className="mensaje-celda">{s.mensaje}</td>
                                    <td>{s.estado}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default MiCuenta;
