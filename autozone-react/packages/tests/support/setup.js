// Agrega a Vitest los matchers de Testing Library: toBeInTheDocument, toHaveClass, etc.
import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach, beforeEach, vi } from "vitest"
import { establecerToken } from "../../../src/services/api"
import { fetchFalso, reiniciarApi } from "./apiFalsa"

// Antes de cada prueba: base de datos falsa limpia y fetch reemplazado por la API falsa (MOCK).
beforeEach(() => {
  reiniciarApi()
  vi.stubGlobal("fetch", vi.fn(fetchFalso))
})

// Como no usamos "globals: true" en Vitest, Testing Library no limpia sola la pantalla
// entre pruebas. Sin esto, los componentes de una prueba quedan dibujados en la siguiente.
afterEach(() => {
  cleanup()
  localStorage.clear()
  establecerToken(null)
  vi.unstubAllGlobals()
})
