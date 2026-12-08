# Créditos de sonido

Todas son grabaciones de **dominio público (CC0 1.0)** tomadas de [Freesound](https://freesound.org). CC0 no obliga a dar crédito, pero lo damos. Se recortaron, se pasaron a mono y se igualó su volumen; los archivos cortos (`.wav`) juntan golpes sueltos en casillas iguales.

| Archivo | Se usa en | Grabación original | Autor |
|---|---|---|---|
| `teclas.wav` | teclazos sueltos (al hablar) | [Mechanical keyboard clicking. Different keys (4)](https://freesound.org/s/412926/) | humi74 |
| `lapiz.mp3` | lápiz en papel (al narrar) | [Writing On Paper.wav](https://freesound.org/s/234016/) | rivernile7 |
| `pasos-tierra.wav` | pasos en tierra | [Footsteps Dirt 01](https://freesound.org/s/264469/) | aglinder |
| `pasos-piso.wav` | pasos en piso duro | [Footsteps on concrete](https://freesound.org/s/459964/) | florianreichelt |
| `reloj.wav` | tictac del reloj de la cocina | [1min Clock Ticking - CC0](https://freesound.org/s/813355/) | bulkmoerls |
| `amb-escuela.mp3` | patio, jardinera y entrada de la prepa | [AMB COLEGIO Y  PAJAROS.wav](https://freesound.org/s/426479/) | nickmed401 |
| `amb-pasillo.mp3` | pasillo de la prepa | [AMB_Pasillos_Instituto_walla](https://freesound.org/s/737170/) | Dani_S.T. |
| `amb-noche.mp3` | El Encinal de noche | [Night Crickets Back Porch.aiff](https://freesound.org/s/333221/) | hdfreema |
| `amb-cerro.mp3` | subida y cima del cerro | [Wind singing in the mountain, some night cricket in background](https://freesound.org/s/165526/) | felix.blume |
| `amb-calle.mp3` | la calle de Tepetlán | [Village in the Mexican Desert: Wadley](https://freesound.org/s/504583/) | felix.blume |
| `amb-feria.mp3` | la feria | [Weekend Fair in Chapultepec Park Mexico City](https://freesound.org/s/623605/) | khenshom |
| `amb-combi.mp3` | la combi | [Vw bus ride interior + turn signal and handbrake](https://freesound.org/s/559375/) | Cinetony |
| `amb-ciber.mp3` | el ciber | [room tone small room with computer fans in open enclosure.flac](https://freesound.org/s/455828/) | kyles |
| `amb-casa.mp3` | la cocina | [Kitchen Ambience At Night .wav](https://freesound.org/s/473718/) | Joao_Janz |
| `amb-oficina.mp3` | Orientación | [room tone office distant voices, sweeping, ticking clock, and thuds Dakar, Senegal, Africa.flac](https://freesound.org/s/450680/) | kyles |

La música, los efectos (notificaciones, el «hilo», el resbalón) y los murmullos de las caminatas siguen hechos con código en `js/sonido.js`.

## Voces de los personajes

Las voces de los diálogos (`voces/*.mp3`) se hicieron con voces de IA de [ElevenLabs](https://elevenlabs.io) (modelo `eleven_v4`), con una cuenta de pago del equipo, que permite usarlas en proyectos propios. Las voces son de la biblioteca pública de ElevenLabs; cada una lleva el nombre que le puso su autor:

| Personaje | Voz |
|---|---|
| Yare | Dany |
| Mari | La Velvet |
| Iker | Antonio |
| Lupita | Barbara |
| Maestra Lucía | Gabriela |
| Abuela Chela | Erika |
| Mamá | Daniela |
| Toño | Tamara |
| Ramiro Díaz | Javi |
| Mau | Sebastian Ig |
| Dulce | Pimentela |
| Rocío | Regina |
| El de la llamada | Esteban |
| Beto | Carlos Garza |
| Doña Tere | EsmeSu |
| Don Chuy | Gabo |
| Tía Elena | Susana Elizabeth |
| Kari | Marlene |
| Rosy | Ana Sofía |
| El prefecto | ElAlejo |
| Alumnos de 3°A y 3°B | Carlos Garza, Ana Sofía, Marlene |

Se generan con `node _generador/voces.js --generar` (solo las líneas que falten). El reparto está en `REPARTO` de ese archivo.
