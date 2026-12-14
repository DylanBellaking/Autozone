package cl.duoc.autozone;

import cl.duoc.autozone.service.ValidadorRun;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ValidadorRunTest {
    @Test
    void aceptaRunValidos() {
        assertThat(ValidadorRun.esValido("12.345.678-5")).isTrue();
        assertThat(ValidadorRun.esValido("11.111.111-1")).isTrue();
        assertThat(ValidadorRun.esValido("10.000.013-k")).isTrue();
    }

    @Test
    void rechazaRunInvalidos() {
        assertThat(ValidadorRun.esValido("12.345.678-9")).isFalse();
        assertThat(ValidadorRun.esValido("abc")).isFalse();
        assertThat(ValidadorRun.esValido(null)).isFalse();
    }
}
