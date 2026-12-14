package cl.duoc.autozone.service;

import cl.duoc.autozone.dto.UsuarioRequest;
import cl.duoc.autozone.dto.UsuarioResponse;
import cl.duoc.autozone.exception.RecursoNoEncontradoException;
import cl.duoc.autozone.exception.ReglaNegocioException;
import cl.duoc.autozone.model.Rol;
import cl.duoc.autozone.model.Usuario;
import cl.duoc.autozone.repository.RefreshTokenRepository;
import cl.duoc.autozone.repository.SolicitudRepository;
import cl.duoc.autozone.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Mantención de usuarios (solo Admin). Reglas de negocio:
 * - El correo es único.
 * - Si se informa RUN, debe ser válido (módulo 11).
 * - Un administrador no puede eliminarse a sí mismo ni quitarse el rol Admin.
 * - Siempre debe quedar al menos un administrador.
 * - Si no se indica contraseña al crear, la inicial es 123456 (igual que antes en el frontend).
 * - Al cambiar el rol o la contraseña se cierran las sesiones abiertas del usuario.
 */
@Service
public class UsuarioService {

    public static final String CONTRASENA_INICIAL = "123456";

    private final UsuarioRepository usuarios;
    private final SolicitudRepository solicitudes;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarios, SolicitudRepository solicitudes,
                          RefreshTokenRepository refreshTokens, PasswordEncoder passwordEncoder) {
        this.usuarios = usuarios;
        this.solicitudes = solicitudes;
        this.refreshTokens = refreshTokens;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarios.findAll().stream().map(UsuarioResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return UsuarioResponse.desde(buscar(id));
    }

    @Transactional
    public UsuarioResponse crear(UsuarioRequest datos) {
        validar(datos, null);
        Usuario usuario = new Usuario();
        copiar(datos, usuario);
        String clave = datos.contrasena() == null || datos.contrasena().isBlank() ? CONTRASENA_INICIAL : datos.contrasena();
        usuario.setContrasena(passwordEncoder.encode(clave));
        return UsuarioResponse.desde(usuarios.save(usuario));
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest datos, Long idAdminActual) {
        Usuario usuario = buscar(id);
        validar(datos, id);
        if (usuario.getRol() == Rol.ADMIN && datos.tipoUsuario() != Rol.ADMIN) {
            if (id.equals(idAdminActual)) {
                throw new ReglaNegocioException(HttpStatus.BAD_REQUEST, "tipoUsuario", "No puedes quitarte el rol de administrador.");
            }
            if (usuarios.countByRol(Rol.ADMIN) <= 1) {
                throw new ReglaNegocioException(HttpStatus.BAD_REQUEST, "tipoUsuario", "Debe existir al menos un administrador.");
            }
        }
        boolean cambiaRol = usuario.getRol() != datos.tipoUsuario();
        copiar(datos, usuario);
        boolean cambiaClave = datos.contrasena() != null && !datos.contrasena().isBlank();
        if (cambiaClave) {
            usuario.setContrasena(passwordEncoder.encode(datos.contrasena()));
        }
        if (cambiaRol || cambiaClave) {
            // Sus permisos cambiaron: debe volver a iniciar sesión.
            refreshTokens.revocarTodosDelUsuario(id);
        }
        return UsuarioResponse.desde(usuario);
    }

    @Transactional
    public void eliminar(Long id, Long idAdminActual) {
        Usuario usuario = buscar(id);
        if (id.equals(idAdminActual)) {
            throw new ReglaNegocioException("No puedes eliminar tu propia cuenta.");
        }
        if (usuario.getRol() == Rol.ADMIN && usuarios.countByRol(Rol.ADMIN) <= 1) {
            throw new ReglaNegocioException("Debe existir al menos un administrador.");
        }
        solicitudes.desvincularUsuario(id);
        refreshTokens.borrarDelUsuario(id);
        usuarios.delete(usuario);
    }

    private Usuario buscar(Long id) {
        return usuarios.findById(id).orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado."));
    }

    private void validar(UsuarioRequest datos, Long idEditando) {
        String correo = datos.correo().trim().toLowerCase();
        boolean repetido = idEditando == null ? usuarios.existsByCorreoIgnoreCase(correo)
                : usuarios.existsByCorreoIgnoreCaseAndIdNot(correo, idEditando);
        if (repetido) {
            throw new ReglaNegocioException(HttpStatus.CONFLICT, "correo", "Ya existe un usuario con ese correo.");
        }
        if (datos.run() != null && !datos.run().isBlank() && !ValidadorRun.esValido(datos.run())) {
            throw new ReglaNegocioException(HttpStatus.BAD_REQUEST, "run", "El RUN no es válido.");
        }
    }

    private void copiar(UsuarioRequest d, Usuario u) {
        u.setRun(vacioANull(d.run()));
        u.setNombre(d.nombre().trim());
        u.setApellidos(vacioANull(d.apellidos()));
        u.setCorreo(d.correo().trim().toLowerCase());
        u.setTelefono(vacioANull(d.telefono()));
        u.setFechaNacimiento(d.fechaNacimiento());
        u.setRol(d.tipoUsuario());
        u.setRegion(vacioANull(d.region()));
        u.setComuna(vacioANull(d.comuna()));
        u.setDireccion(vacioANull(d.direccion()));
    }

    private static String vacioANull(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
