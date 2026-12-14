package cl.duoc.autozone.service;

/**
 * Valida un RUN chileno (ej. 12.345.678-5) con el algoritmo del módulo 11,
 * el mismo que usa el frontend. Así la regla se cumple aunque alguien llame a la API directamente.
 */
public final class ValidadorRun {

    private ValidadorRun() {
    }

    public static boolean esValido(String run) {
        if (run == null) return false;
        String limpio = run.replace(".", "").replace("-", "").trim().toUpperCase();
        if (!limpio.matches("\\d{7,8}[0-9K]")) return false;
        String cuerpo = limpio.substring(0, limpio.length() - 1);
        char dv = limpio.charAt(limpio.length() - 1);
        int suma = 0;
        int multiplicador = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * multiplicador;
            multiplicador = multiplicador == 7 ? 2 : multiplicador + 1;
        }
        int resto = 11 - (suma % 11);
        char esperado = resto == 11 ? '0' : resto == 10 ? 'K' : Character.forDigit(resto, 10);
        return dv == esperado;
    }
}
