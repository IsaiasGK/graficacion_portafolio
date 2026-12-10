# Taller de Robótica 3D

Proyecto individual de Graficación de **Isaias Eliel Gasca Ku**, Ingeniería en Sistemas Computacionales, grupo **ISC-3A**, Instituto Tecnológico Superior de Felipe Carrillo Puerto. Docente: **MTI. Paloma Gongora Sabido**.

## Descripción del proyecto

El Taller de Robótica 3D es un entorno virtual interactivo que simula un laboratorio de automatización con tres estaciones. Su objetivo es aplicar modelado 3D, iluminación, animación e interacción en una escena web que se pueda recorrer con cámara en primera persona.

- [Abrir el taller publicado en Netlify](https://dreamy-kulfi-9e6b97.netlify.app/)
- [Portafolio de Graficación, actividad 4.1](https://isaiasgk.github.io/graficacion_portafolio/)

## Funcionalidades

| Estación | Qué se puede hacer |
| --- | --- |
| Brazo mecánico | Controlar el giro de la base, la inclinación del hombro, la flexión del codo y la apertura de la pinza. También se puede activar el movimiento automático. |
| Carrito robot | Avanzar, retroceder y girar dentro de su plataforma. También cuenta con movimiento automático. |
| Robot y compuerta | Hacer bailar al robot, devolverlo a reposo o activar un saludo que envía una señal a la compuerta. La compuerta también se puede abrir o cerrar manualmente. |

El modo **Explorar** permite caminar con WASD o las flechas y mirar arrastrando el ratón. Al hacer clic en una estación aparecen sus controles. El **Recorrido guiado** mueve la cámara automáticamente entre las tres zonas. En la entrada se encuentra la ficha institucional con los datos del proyecto y los logotipos de la institución y de la carrera.

## Tecnologías utilizadas

- **HTML y CSS** para la página, la interfaz de navegación y las fichas.
- **JavaScript y Three.js** para el escenario WebGL, la cámara, la iluminación, las sombras y la detección de clics con Raycaster.
- **Canvas 2D** para generar texturas y letreros dentro de la escena.
- **GLTFLoader** para cargar [RobotExpressive.glb](https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb), modelo externo del ejemplo de Three.js. Si no carga, se utiliza el robot articulado construido en el código.
- **Node.js, npm y Vite** para ejecutar el proyecto durante el desarrollo.

## Organización del código

| Archivo | Función |
| --- | --- |
| `index.html` | Estructura de la página y paneles de interfaz. |
| `style.css` | Estilos de los botones, encabezado, fichas y controles. |
| `main.js` | Escenario, estaciones, cámara, modelos, animaciones e interacciones. |
| `package.json` | Dependencias y comandos del proyecto. |
| `logo-tecnm.webp` y `logo-isc.webp` | Logotipos para la placa institucional. |

## Ejecución local

Con Node.js instalado, abre una terminal en la carpeta que contiene `package.json` y ejecuta:

```bash
npm install
npm run dev
```

Abre la dirección local que muestra Vite. Para usar el modelo externo del robot se requiere conexión a Internet.

## Conclusiones

El proyecto permitió aplicar conceptos de Graficación en un entorno que responde a las acciones del usuario. El brazo muestra cómo se relacionan las transformaciones de piezas articuladas. El carrito convierte el giro y el avance en cambios de posición y la compuerta responde al estado de la estación. El recorrido libre y el guiado permiten observar los mismos elementos desde distintos puntos. La organización del código y las instrucciones de ejecución facilitan revisar el proyecto y retomarlo después.
