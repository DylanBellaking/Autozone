package cl.duoc.autozone;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Pruebas de punta a punta de la API (con base de datos H2 en memoria y los datos iniciales).
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class ApiIntegracionTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    ObjectMapper json;

    private MvcResult login(String correo, String clave) throws Exception {
        return mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"" + correo + "\",\"contrasena\":\"" + clave + "\"}"))
                .andExpect(status().isOk()).andReturn();
    }

    private String token(String correo) throws Exception {
        return json.readTree(login(correo, "123456").getResponse().getContentAsString()).get("accessToken").asText();
    }

    private String bearer(String correo) throws Exception {
        return "Bearer " + token(correo);
    }

    // ---------- Catálogo público ----------

    @Test
    void elCatalogoEsPublico() throws Exception {
        mvc.perform(get("/api/v1/productos")).andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[0].nombre").value("BMW Serie 3"))
                .andExpect(jsonPath("$[0].imagenesInterior", hasSize(3)));
        mvc.perform(get("/api/v1/productos").param("categoria", "Híbrido"))
                .andExpect(jsonPath("$", hasSize(1)));
    }

    // ---------- Autenticación ----------

    @Test
    void loginEntregaJwtYCookieHttpOnly() throws Exception {
        MvcResult r = login("admin@duoc.cl", "123456");
        JsonNode cuerpo = json.readTree(r.getResponse().getContentAsString());
        assertThat(cuerpo.get("accessToken").asText()).contains(".");
        assertThat(cuerpo.get("usuario").get("tipoUsuario").asText()).isEqualTo("Admin");
        assertThat(cuerpo.get("usuario").has("contrasena")).isFalse();
        String setCookie = r.getResponse().getHeader("Set-Cookie");
        assertThat(setCookie).contains("autozone_refresh=").contains("HttpOnly").contains("SameSite=Strict").contains("Path=/api/v1/auth");
    }

    @Test
    void loginIncorrectoResponde401() throws Exception {
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"admin@duoc.cl\",\"contrasena\":\"malaclave\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensaje").value("Correo o contraseña incorrectos."));
    }

    @Test
    void registroCreaClienteYRechazaCorreoRepetido() throws Exception {
        String cuerpo = "{\"nombre\":\"Ana\",\"correo\":\"ana@gmail.com\",\"telefono\":\"\",\"contrasena\":\"clave1\"}";
        mvc.perform(post("/api/v1/auth/registro").contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.tipoUsuario").value("Cliente"));
        mvc.perform(post("/api/v1/auth/registro").contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.errores.correo").exists());
    }

    @Test
    void refreshRotaElTokenYDetectaReutilizacion() throws Exception {
        Cookie original = login("cliente@gmail.com", "123456").getResponse().getCookie("autozone_refresh");
        MvcResult renovado = mvc.perform(post("/api/v1/auth/refresh").cookie(original))
                .andExpect(status().isOk()).andExpect(jsonPath("$.accessToken").isNotEmpty()).andReturn();
        Cookie nueva = renovado.getResponse().getCookie("autozone_refresh");
        assertThat(nueva.getValue()).isNotEqualTo(original.getValue());

        // Reutilizar el token viejo => 401 y se revocan todas las sesiones (incluida la nueva)
        mvc.perform(post("/api/v1/auth/refresh").cookie(original)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/auth/refresh").cookie(nueva)).andExpect(status().isUnauthorized());
    }

    @Test
    void logoutRevocaElRefreshToken() throws Exception {
        Cookie cookie = login("cliente@gmail.com", "123456").getResponse().getCookie("autozone_refresh");
        mvc.perform(post("/api/v1/auth/logout").cookie(cookie)).andExpect(status().isNoContent());
        mvc.perform(post("/api/v1/auth/refresh").cookie(cookie)).andExpect(status().isUnauthorized());
    }

    @Test
    void tokenAlteradoEsRechazado() throws Exception {
        String t = token("admin@duoc.cl");
        String alterado = t.substring(0, t.length() - 3) + "abc";
        mvc.perform(get("/api/v1/usuarios").header("Authorization", "Bearer " + alterado))
                .andExpect(status().isUnauthorized());
    }

    // ---------- Roles ----------

    @Test
    void sinTokenNoSePuedeCrearProducto() throws Exception {
        mvc.perform(post("/api/v1/productos").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void clienteYVendedorNoPuedenAdministrarUsuarios() throws Exception {
        mvc.perform(get("/api/v1/usuarios").header("Authorization", bearer("cliente@gmail.com"))).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/usuarios").header("Authorization", bearer("vendedor@duoc.cl"))).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/usuarios").header("Authorization", bearer("admin@duoc.cl")))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(3)));
    }

    @Test
    void vendedorVeSolicitudesPeroNoPuedeEliminarProductos() throws Exception {
        String vendedor = bearer("vendedor@duoc.cl");
        mvc.perform(get("/api/v1/solicitudes").header("Authorization", vendedor)).andExpect(status().isOk());
        mvc.perform(delete("/api/v1/productos/1").header("Authorization", vendedor)).andExpect(status().isForbidden());
    }

    // ---------- CRUD de productos ----------

    @Test
    void adminHaceCrudDeProductos() throws Exception {
        String admin = bearer("admin@duoc.cl");
        String nuevo = """
                {"codigo":"A005","nombre":"Kia Sportage","descripcion":"SUV familiar","precio":24990000,
                 "stock":4,"stockCritico":1,"categoria":"SUV","imagen":"/img/auto1.jpg"}""";
        MvcResult creado = mvc.perform(post("/api/v1/productos").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(nuevo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.marca").value("KIA"))
                .andExpect(jsonPath("$.modelo").value("Sportage"))
                .andExpect(jsonPath("$.kilometraje").value("0 km")).andReturn();
        long id = json.readTree(creado.getResponse().getContentAsString()).get("id").asLong();

        // código repetido
        mvc.perform(post("/api/v1/productos").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON).content(nuevo))
                .andExpect(status().isConflict());

        mvc.perform(put("/api/v1/productos/" + id).header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content(nuevo.replace("\"stock\":4", "\"stock\":1")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.stockEnNivelCritico").value(true));

        mvc.perform(get("/api/v1/productos/stock-critico").header("Authorization", admin))
                .andExpect(jsonPath("$[*].codigo", hasItem("A005")));

        mvc.perform(delete("/api/v1/productos/" + id).header("Authorization", admin)).andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/productos/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void validacionDeProductoDevuelveErroresPorCampo() throws Exception {
        mvc.perform(post("/api/v1/productos").header("Authorization", bearer("admin@duoc.cl"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"codigo\":\"\",\"precio\":-1}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.codigo").exists())
                .andExpect(jsonPath("$.errores.precio").exists())
                .andExpect(jsonPath("$.errores.nombre").exists());
    }

    // ---------- Usuarios: reglas de negocio ----------

    @Test
    void adminNoPuedeEliminarseNiCrearRunInvalido() throws Exception {
        String admin = bearer("admin@duoc.cl");
        mvc.perform(delete("/api/v1/usuarios/1").header("Authorization", admin))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.mensaje").value("No puedes eliminar tu propia cuenta."));
        mvc.perform(post("/api/v1/usuarios").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"run\":\"12.345.678-9\",\"nombre\":\"X\",\"correo\":\"x@duoc.cl\",\"tipoUsuario\":\"Vendedor\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errores.run").exists());
    }

    @Test
    void usuarioCreadoPorAdminEntraConClaveInicial() throws Exception {
        mvc.perform(post("/api/v1/usuarios").header("Authorization", bearer("admin@duoc.cl")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Pedro\",\"correo\":\"pedro@duoc.cl\",\"tipoUsuario\":\"Vendedor\"}"))
                .andExpect(status().isCreated());
        MvcResult r = login("pedro@duoc.cl", "123456");
        assertThat(r.getResponse().getContentAsString()).contains("\"tipoUsuario\":\"Vendedor\"");
    }

    // ---------- Solicitudes ----------

    @Test
    void flujoDeSolicitudes() throws Exception {
        String cliente = bearer("cliente@gmail.com");
        String solicitud = """
                {"tipo":"solicitud","productoId":1,"nombre":"Carlos","correo":"cliente@gmail.com",
                 "telefono":"+56 9 3333 4444","mensaje":"Me interesa","financiamiento":true}""";
        MvcResult creada = mvc.perform(post("/api/v1/solicitudes").header("Authorization", cliente)
                        .contentType(MediaType.APPLICATION_JSON).content(solicitud))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("Pendiente"))
                .andExpect(jsonPath("$.vehiculo").value("2026 BMW Serie 3")).andReturn();
        long id = json.readTree(creada.getResponse().getContentAsString()).get("id").asLong();

        // Visitante sin sesión también puede escribir por la página Contacto
        mvc.perform(post("/api/v1/solicitudes").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tipo\":\"contacto\",\"nombre\":\"Visita\",\"correo\":\"v@gmail.com\",\"asunto\":\"Horario\",\"mensaje\":\"Hola\"}"))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/v1/solicitudes/mias").header("Authorization", cliente))
                .andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/v1/solicitudes").header("Authorization", cliente)).andExpect(status().isForbidden());

        String vendedor = bearer("vendedor@duoc.cl");
        mvc.perform(patch("/api/v1/solicitudes/" + id + "/estado").header("Authorization", vendedor)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"Atendida\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("Atendida"))
                .andExpect(jsonPath("$.atendidaPor").value("vendedor@duoc.cl"));

        mvc.perform(get("/api/v1/admin/resumen").header("Authorization", vendedor))
                .andExpect(jsonPath("$.solicitudesPendientes").value(1));
    }

    @Test
    void swaggerEstaDisponible() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/v1/productos']").exists())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth").exists());
    }
}
