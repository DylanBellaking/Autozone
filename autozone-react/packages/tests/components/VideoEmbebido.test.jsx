import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import VideoEmbebido from "../../../src/components/VideoEmbebido";
import { obtenerUrlEmbebida } from "../../../src/utils/video";

describe("VideoEmbebido", () => {
    it("convierte enlaces de YouTube al formato embebido", () => {
        expect(obtenerUrlEmbebida("https://www.youtube.com/watch?v=abcdefghijk")).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
        expect(obtenerUrlEmbebida("https://youtu.be/abcdefghijk")).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
        expect(obtenerUrlEmbebida("https://vimeo.com/123")).toBe("");
    });
    it("muestra el iframe con el título recibido por props", () => {
        render(<VideoEmbebido url="https://youtu.be/abcdefghijk" titulo="Video de prueba" />);
        const iframe = screen.getByTitle("Video de prueba");
        expect(iframe.tagName).toBe("IFRAME");
        expect(iframe).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/abcdefghijk");
    });
    it("no muestra nada si el enlace está vacío", () => {
        const { container } = render(<VideoEmbebido url="" titulo="Sin video" />);
        expect(container).toBeEmptyDOMElement();
    });
});
