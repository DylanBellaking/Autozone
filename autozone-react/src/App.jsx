import { Route, Routes, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import RutaProtegida from "./components/RutaProtegida";
import Inicio from "./pages/Inicio";
import Vehiculos from "./pages/Vehiculos";
import Nosotros from "./pages/Nosotros";
import Blogs from "./pages/Blogs";
import Contacto from "./pages/Contacto";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Admin from "./pages/Admin";
import MiCuenta from "./pages/MiCuenta";
import AccesoDenegado from "./pages/AccesoDenegado";
import NoEncontrada from "./pages/NoEncontrada";
import { useAuth } from "./context/AuthContext";

// =====================================================
// COMPONENTE PRINCIPAL: App
// =====================================================
// - La sesión la maneja AuthContext (useAuth): usuario, cargando, iniciarSesion, cerrarSesion.
// - Define las RUTAS (React Router). Las rutas privadas se envuelven en <RutaProtegida>:
//     /admin     → permiso "verPanel" (Admin y Vendedor)
//     /mi-cuenta → cualquier usuario con sesión
function App() {
    const navigate = useNavigate();
    const { usuario, cerrarSesion } = useAuth();

    async function salir() {
        await cerrarSesion();
        navigate("/");
    }

    return (
        <>
            <Navbar usuario={usuario} onCerrarSesion={salir} />
            <main className="contenido-app">
                <Routes>
                    <Route path="/" element={<Inicio />} />
                    <Route path="/vehiculos" element={<Vehiculos />} />
                    <Route path="/nosotros" element={<Nosotros />} />
                    <Route path="/blogs" element={<Blogs />} />
                    <Route path="/contacto" element={<Contacto />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/registro" element={<Registro />} />
                    <Route
                        path="/admin"
                        element={
                            <RutaProtegida permiso="verPanel">
                                <Admin usuario={usuario} onCerrarSesion={salir} />
                            </RutaProtegida>
                        }
                    />
                    <Route
                        path="/mi-cuenta"
                        element={
                            <RutaProtegida permiso="verMiCuenta">
                                <MiCuenta usuario={usuario} />
                            </RutaProtegida>
                        }
                    />
                    <Route path="/acceso-denegado" element={<AccesoDenegado />} />
                    <Route path="*" element={<NoEncontrada />} />
                </Routes>
            </main>
            <Footer />
        </>
    );
}

export default App;
