# NutriQA

NutriQA es una página web y una app móvil que guían a las personas en temas de nutrición y salud. La idea es ayudar a cada usuario a entender qué come, cuánto necesita y cómo mejorar sus hábitos, con recomendaciones claras y un seguimiento sencillo de su progreso.

> **Estado:** el proyecto está en sus inicios. Todavía no hay código; este README describe hacia dónde vamos.

## Funcionalidades planeadas

Todas estas funciones están **planeadas** y aún no están implementadas.

- [ ] **Perfil personal:** edad, peso, altura, nivel de actividad, objetivos (bajar, mantener o subir de peso) y preferencias o restricciones alimentarias.
- [ ] **Calorías y macros:** cálculo de las calorías diarias recomendadas y de la distribución de proteínas, carbohidratos y grasas según el perfil.
- [ ] **Planes de comidas:** sugerencias de menús y recetas adaptadas a los objetivos y preferencias del usuario.
- [ ] **Seguimiento:** registro de comidas, peso y hábitos, con gráficas para ver el progreso en el tiempo.

## Stack tecnológico

El proyecto será un **monorepo en TypeScript** con estas partes:

| Parte | Tecnología |
| --- | --- |
| Web | [Next.js](https://nextjs.org/) |
| App móvil (iOS y Android) | [Expo](https://expo.dev/) / React Native |
| Backend | Node.js o [Supabase](https://supabase.com/) (por decidir) |

## Requisitos previos

Para trabajar en el proyecto (en Mac, desde la terminal) necesitas:

- **Node.js LTS.** Puedes instalarlo con [Homebrew](https://brew.sh/):
  ```bash
  brew install node
  node -v   # verifica la versión
  ```
- **Git** (viene con las herramientas de línea de comandos de Xcode, o con `brew install git`).
- **Expo Go** en tu teléfono, desde la App Store o Google Play, para probar la app móvil.

## Primeros pasos

```bash
git clone https://github.com/manfredmontero/nutriqa.git
cd nutriqa
```

Las instrucciones para instalar dependencias y levantar la web y la app se agregarán aquí cuando exista el código.

## Aviso médico

NutriQA ofrece información general con fines educativos y **no sustituye el consejo, diagnóstico ni tratamiento de un médico, nutricionista u otro profesional de la salud**. Antes de hacer cambios importantes en tu alimentación, actividad física o tratamiento, especialmente si tienes alguna condición médica, estás embarazada o tomas medicamentos, consulta con un profesional calificado.
