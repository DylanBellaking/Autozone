package cl.duoc.autozone.config;

import cl.duoc.autozone.model.ImagenInterior;
import cl.duoc.autozone.model.Producto;
import cl.duoc.autozone.model.Rol;
import cl.duoc.autozone.model.Usuario;
import cl.duoc.autozone.repository.ProductoRepository;
import cl.duoc.autozone.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Datos iniciales: se cargan solo si las tablas están vacías (primer arranque).
 * Usuarios de prueba (contraseña 123456): admin@duoc.cl, vendedor@duoc.cl, cliente@gmail.com.
 */
@Configuration
public class CargaInicial implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(CargaInicial.class);

    private final UsuarioRepository usuarios;
    private final ProductoRepository productos;
    private final PasswordEncoder passwordEncoder;

    public CargaInicial(UsuarioRepository usuarios, ProductoRepository productos, PasswordEncoder passwordEncoder) {
        this.usuarios = usuarios;
        this.productos = productos;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarios.count() == 0) {
            String clave = passwordEncoder.encode("123456");
            usuarios.saveAll(List.of(
                    Usuario.builder().run("12.345.678-5").nombre("Administrador").apellidos("AUTOZONE").correo("admin@duoc.cl")
                            .contrasena(clave).rol(Rol.ADMIN).region("Región Metropolitana").comuna("Santiago")
                            .direccion("Av. Principal 123").build(),
                    Usuario.builder().run("11.111.111-1").nombre("Valentina").apellidos("Vendedora").correo("vendedor@duoc.cl")
                            .contrasena(clave).telefono("+56 9 1111 2222").rol(Rol.VENDEDOR)
                            .region("Región Metropolitana").comuna("Providencia").build(),
                    Usuario.builder().nombre("Carlos").apellidos("Muñoz").correo("cliente@gmail.com").contrasena(clave)
                            .telefono("+56 9 3333 4444").rol(Rol.CLIENTE).build()));
            log.info("Usuarios iniciales creados (admin@duoc.cl / vendedor@duoc.cl / cliente@gmail.com, clave 123456)");
        }
        if (productos.count() == 0) {
            productos.saveAll(List.of(
                    auto("A001", "BMW Serie 3", "BMW", "Serie 3", "320i 2.0 AUT", "Bencina", 28990000L, 5, 2, "Sedán", "/img/auto1.jpg",
                            "Un vehículo deportivo y elegante que combina rendimiento, tecnología y comodidad para ofrecer una experiencia de conducción excepcional.",
                            null,
                            List.of(img("/img/bmw/serie3-2026-beige.jpg", "BMW Serie 3: interior beige Canberra", "Beige Canberra"),
                                    img("/img/bmw/serie3-2026-negro.jpg", "BMW Serie 3: interior negro", "Negro"),
                                    img("/img/bmw/serie3-2026-rojo.jpg", "BMW Serie 3: interior rojo Tacora", "Rojo Tacora"))),
                    auto("A002", "Audi A4", "AUDI", "A4", "40 TFSI 2.0 AUT", "Bencina", 31490000L, 3, 2, "Sedán", "/img/auto2.jpg",
                            "El Audi A4 combina elegancia, tecnología y comodidad en un vehículo diseñado para entregar una experiencia de conducción moderna y sofisticada.",
                            "Interiores de referencia del Audi A4 2024–2025. No corresponden a un modelo A4 2026.",
                            List.of(img("/img/audi/interior-beige.jpg", "Audi A4: interior beige", "Beige"),
                                    img("/img/audi/interior-negro.webp", "Audi A4: interior negro", "Negro"),
                                    img("/img/audi/interior-marron.jpg", "Audi A4: interior marrón", "Marrón"))),
                    auto("A003", "Mercedes-Benz Clase C", "MERCEDES-BENZ", "Clase C", "C 200 1.5 AUT", "Bencina", 35990000L, 2, 1, "Sedán", "/img/auto3.jpg",
                            "El Mercedes-Benz Clase C destaca por su diseño premium, confort y tecnología, ofreciendo una experiencia de conducción elegante y dinámica.",
                            "Interiores de referencia de distintas versiones y mercados del Clase C; el equipamiento puede variar.",
                            List.of(img("/img/mercedes/interior-beige-v2.jpg", "Mercedes-Benz Clase C: interior beige macchiato", "Beige Macchiato"),
                                    img("/img/mercedes/interior-negro-v2.jpg", "Mercedes-Benz Clase C: interior negro", "Negro"),
                                    img("/img/mercedes/interior-marron-v2.jpg", "Mercedes-Benz Clase C: interior marrón y negro", "Marrón y negro"))),
                    auto("A004", "Toyota Corolla", "TOYOTA", "Corolla", "Hybrid 1.8 CVT", "Híbrido", 21990000L, 6, 2, "Híbrido", "/img/auto4.jpg",
                            "El Toyota Corolla ofrece eficiencia, seguridad y comodidad, siendo una excelente alternativa para quienes buscan un vehículo moderno y confiable.",
                            "Tapicerías de referencia de distintas versiones del Corolla 2026; su disponibilidad depende de la versión.",
                            List.of(img("/img/toyota/interior-beige-v2.png", "Toyota Corolla: interior beige bicolor", "Beige bicolor"),
                                    img("/img/toyota/interior-gris-v2.png", "Toyota Corolla: interior gris bicolor", "Gris bicolor"),
                                    img("/img/toyota/interior-rojo-v2.png", "Toyota Corolla: interior negro con detalles rojos", "Negro con detalles rojos")))));
            log.info("Catálogo inicial de 4 vehículos creado");
        }
    }

    private static Producto auto(String codigo, String nombre, String marca, String modelo, String version, String combustible,
                                 Long precio, int stock, int stockCritico, String categoria, String imagen, String descripcion,
                                 String nota, List<ImagenInterior> interiores) {
        return Producto.builder().codigo(codigo).nombre(nombre).marca(marca).modelo(modelo).version(version)
                .condicion("Nuevo").anio(2026).transmision("Automática").combustible(combustible).kilometraje("0 km")
                .descripcion(descripcion).precio(precio).stock(stock).stockCritico(stockCritico).categoria(categoria)
                .imagen(imagen).notaGaleria(nota).imagenesInterior(new java.util.ArrayList<>(interiores)).build();
    }

    private static ImagenInterior img(String src, String alt, String etiqueta) {
        return new ImagenInterior(src, alt, etiqueta);
    }
}
