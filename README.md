# Registro escolar de inasistencias y llegadas tarde

Este repositorio contiene una aplicación web base y un ejemplo en Python para enseñar a estudiantes cómo diseñar una solución escolar que registre llegadas tarde e inasistencias.

## Idea de aplicación sugerida

Una buena opción para publicar en una tienda como Google Play es una **PWA o app móvil híbrida** llamada, por ejemplo, **Control de Llegadas Tarde**:

- **Coordinador:** crea usuarios docentes, administra estudiantes de grados 6.º a 11.º y consulta informes semanales.
- **Docente:** registra una llegada tarde o inasistencia desde el celular en la entrada o durante clase.
- **Informes:** resumen semanal por tipo de registro, por grado y listado de estudiantes reincidentes.

Para una versión real publicable, la app debería conectarse a un backend con base de datos, autenticación segura y permisos por rol. El archivo `registro_inasistencias.py` muestra la lógica de negocio sin base de datos para facilitar la explicación en clase.

## Clase de Python para enseñar la lógica

El archivo `registro_inasistencias.py` incluye la clase `SistemaInasistencias`, que permite:

1. Crear el usuario coordinador.
2. Crear docentes desde el coordinador.
3. Agregar estudiantes de grado 6 a 11.
4. Registrar llegadas tarde o inasistencias desde un docente.
5. Generar un informe semanal visible para coordinación.

Ejecuta el ejemplo con:

```bash
python registro_inasistencias.py
```

## Ejecutar la aplicación web localmente

**Prerequisitos:** Node.js

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Ejecuta la app:
   ```bash
   npm run dev
   ```
3. Compila para producción:
   ```bash
   npm run build
   ```
