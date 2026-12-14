// Artículos del blog. Cada artículo se muestra como tarjeta y, al leerlo, en una ventana.
const blogs = [
    {
        id: 1,
        categoria: "AUTOMÓVILES",
        titulo: "¿Por qué los autos deportivos tienen diseños más aerodinámicos?",
        resumen: "La aerodinámica permite reducir la resistencia del aire y mejorar el comportamiento del vehículo durante la conducción.",
        imagen: "/img/auto1.jpg",
        alt: "BMW Serie 3",
        parrafos: [
            "La aerodinámica es uno de los elementos más importantes en el diseño de un automóvil. Su objetivo principal es permitir que el aire rodee el vehículo de manera más eficiente.",
            "En los automóviles deportivos, este aspecto cobra especial importancia porque una menor resistencia del aire puede contribuir al rendimiento y estabilidad del vehículo.",
            "Por esta razón, muchos modelos deportivos utilizan líneas más bajas, elementos específicos en la carrocería y diseños que favorecen el flujo del aire."
        ]
    },
    {
        id: 2,
        categoria: "TECNOLOGÍA",
        titulo: "La evolución de la tecnología en los automóviles",
        resumen: "Los vehículos modernos incorporan sistemas tecnológicos que mejoran la seguridad, comodidad y experiencia de conducción.",
        imagen: "/img/auto4.jpg",
        alt: "Toyota Corolla",
        parrafos: [
            "La industria automotriz ha incorporado diferentes avances tecnológicos durante los últimos años, transformando la forma en que las personas interactúan con sus vehículos.",
            "Actualmente podemos encontrar sistemas de asistencia a la conducción, cámaras, sensores, pantallas digitales y diferentes herramientas destinadas a mejorar la seguridad y comodidad.",
            "Estos avances también han permitido que los vehículos sean cada vez más eficientes y que la experiencia de conducción sea más conectada e intuitiva."
        ]
    }
];

export default blogs;
