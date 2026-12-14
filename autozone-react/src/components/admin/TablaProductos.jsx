import { formatearPrecio } from "../../utils/formato";

// =====================================================
// COMPONENTE: TablaProductos
// =====================================================
// Props:
//   productos  → lista a mostrar
//   onEditar   → recibe el producto a editar   (si no se entrega, no se muestra el botón)
//   onEliminar → recibe el producto a eliminar (si no se entrega, no se muestra el botón)
// Así el Vendedor ve la misma tabla, pero sin acciones (solo lectura).
// Es un componente "de presentación": no guarda nada, solo avisa al padre (Admin).
function TablaProductos({ productos, onEditar, onEliminar }) {
    const conAcciones = Boolean(onEditar || onEliminar);
    if (productos.length === 0) {
        return <p className="admin-descripcion">No hay productos registrados.</p>;
    }
    return (
        <div className="table-responsive tabla-autozone">
            <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                    <tr>
                        <th>Código</th><th>Vehículo</th><th>Precio</th><th>Stock</th>{conAcciones && <th className="text-end">Acciones</th>}
                    </tr>
                </thead>
                <tbody>
                    {productos.map((producto) => {
                        const critico = producto.stock <= producto.stockCritico;
                        return (
                            <tr key={producto.id}>
                                <td>{producto.codigo}</td>
                                <td><strong>{producto.nombre}</strong></td>
                                <td>{formatearPrecio(producto.precio)}</td>
                                {/* Stock en rojo cuando está en nivel crítico */}
                                <td className={critico ? "stock-critico" : ""}>
                                    {producto.stock}{critico && <span className="visually-hidden"> (stock crítico)</span>}
                                </td>
                                {conAcciones && (
                                    <td className="text-end">
                                        <div className="admin-acciones justify-content-end">
                                            {onEditar && <button type="button" onClick={() => onEditar(producto)} aria-label={`Editar ${producto.nombre}`}>Editar</button>}
                                            {onEliminar && <button type="button" onClick={() => onEliminar(producto)} aria-label={`Eliminar ${producto.nombre}`}>Eliminar</button>}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default TablaProductos;
