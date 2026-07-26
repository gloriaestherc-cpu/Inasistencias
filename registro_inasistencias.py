"""Modelo educativo para una app de registro de llegadas tarde e inasistencias.

La clase usa solo Python estándar y guarda la información en memoria para que
los estudiantes entiendan primero la lógica del negocio. Luego se puede conectar
con una base de datos y una interfaz móvil/web.
"""

from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta
from enum import Enum
from typing import Literal
from uuid import uuid4


class Rol(str, Enum):
    """Roles básicos de la institución."""

    COORDINADOR = "coordinador"
    DOCENTE = "docente"


TipoRegistro = Literal["llegada_tarde", "inasistencia"]


@dataclass(slots=True)
class Usuario:
    id: str
    nombre: str
    correo: str
    rol: Rol


@dataclass(slots=True)
class Estudiante:
    id: str
    nombres: str
    grado: int
    grupo: str
    acudiente: str = ""


@dataclass(slots=True)
class RegistroAsistencia:
    id: str
    estudiante_id: str
    tipo: TipoRegistro
    fecha: date
    hora: str
    observacion: str
    registrado_por: str
    creado_en: datetime = field(default_factory=datetime.now)


class SistemaInasistencias:
    """Clase central para enseñar la lógica de una app escolar.

    Reglas incluidas:
    - Solo un coordinador puede crear docentes.
    - Los docentes pueden registrar llegadas tarde o inasistencias.
    - El coordinador puede consultar informes semanales por grado y estudiante.
    - El colegio maneja grados de sexto a once (6 a 11).
    """

    GRADOS_PERMITIDOS = set(range(6, 12))

    def __init__(self, nombre_institucion: str) -> None:
        self.nombre_institucion = nombre_institucion
        self.usuarios: dict[str, Usuario] = {}
        self.estudiantes: dict[str, Estudiante] = {}
        self.registros: list[RegistroAsistencia] = []

    def crear_coordinador(self, nombre: str, correo: str) -> Usuario:
        """Crea el primer usuario coordinador de la aplicación."""
        if any(usuario.rol == Rol.COORDINADOR for usuario in self.usuarios.values()):
            raise ValueError("Ya existe un coordinador registrado.")
        return self._crear_usuario(nombre, correo, Rol.COORDINADOR)

    def crear_docente(self, coordinador_id: str, nombre: str, correo: str) -> Usuario:
        """Permite que el coordinador asigne usuarios docentes."""
        self._exigir_rol(coordinador_id, Rol.COORDINADOR)
        return self._crear_usuario(nombre, correo, Rol.DOCENTE)

    def agregar_estudiante(
        self,
        coordinador_id: str,
        nombres: str,
        grado: int,
        grupo: str,
        acudiente: str = "",
    ) -> Estudiante:
        """Registra un estudiante entre los grados sexto y once."""
        self._exigir_rol(coordinador_id, Rol.COORDINADOR)
        if grado not in self.GRADOS_PERMITIDOS:
            raise ValueError("El grado debe estar entre 6 y 11.")

        estudiante = Estudiante(
            id=str(uuid4()),
            nombres=nombres.strip(),
            grado=grado,
            grupo=grupo.strip().upper(),
            acudiente=acudiente.strip(),
        )
        self.estudiantes[estudiante.id] = estudiante
        return estudiante

    def registrar_evento(
        self,
        docente_id: str,
        estudiante_id: str,
        tipo: TipoRegistro,
        fecha: date | None = None,
        hora: str | None = None,
        observacion: str = "",
    ) -> RegistroAsistencia:
        """Registra una llegada tarde o una inasistencia realizada por un docente."""
        self._exigir_rol(docente_id, Rol.DOCENTE)
        if estudiante_id not in self.estudiantes:
            raise ValueError("El estudiante no existe.")
        if tipo not in ("llegada_tarde", "inasistencia"):
            raise ValueError("El tipo debe ser 'llegada_tarde' o 'inasistencia'.")

        ahora = datetime.now()
        registro = RegistroAsistencia(
            id=str(uuid4()),
            estudiante_id=estudiante_id,
            tipo=tipo,
            fecha=fecha or ahora.date(),
            hora=hora or ahora.strftime("%H:%M"),
            observacion=observacion.strip(),
            registrado_por=docente_id,
        )
        self.registros.append(registro)
        return registro

    def informe_semanal(self, coordinador_id: str, fecha_referencia: date | None = None) -> dict:
        """Genera el informe que ve el coordinador para la semana seleccionada."""
        self._exigir_rol(coordinador_id, Rol.COORDINADOR)
        inicio, fin = self._rango_semana(fecha_referencia or date.today())
        registros_semana = [r for r in self.registros if inicio <= r.fecha <= fin]

        total_por_tipo = Counter(r.tipo for r in registros_semana)
        total_por_grado: dict[int, int] = defaultdict(int)
        total_por_estudiante: Counter[str] = Counter()

        for registro in registros_semana:
            estudiante = self.estudiantes[registro.estudiante_id]
            total_por_grado[estudiante.grado] += 1
            total_por_estudiante[estudiante.id] += 1

        estudiantes_reincidentes = [
            {
                "estudiante": self.estudiantes[estudiante_id].nombres,
                "grado": self.estudiantes[estudiante_id].grado,
                "grupo": self.estudiantes[estudiante_id].grupo,
                "total": total,
            }
            for estudiante_id, total in total_por_estudiante.most_common()
            if total >= 2
        ]

        return {
            "institucion": self.nombre_institucion,
            "semana": {"inicio": inicio.isoformat(), "fin": fin.isoformat()},
            "total_registros": len(registros_semana),
            "por_tipo": dict(total_por_tipo),
            "por_grado": dict(sorted(total_por_grado.items())),
            "estudiantes_reincidentes": estudiantes_reincidentes,
        }

    def _crear_usuario(self, nombre: str, correo: str, rol: Rol) -> Usuario:
        if any(usuario.correo == correo for usuario in self.usuarios.values()):
            raise ValueError("Ya existe un usuario con ese correo.")
        usuario = Usuario(id=str(uuid4()), nombre=nombre.strip(), correo=correo.strip().lower(), rol=rol)
        self.usuarios[usuario.id] = usuario
        return usuario

    def _exigir_rol(self, usuario_id: str, rol: Rol) -> None:
        usuario = self.usuarios.get(usuario_id)
        if usuario is None or usuario.rol != rol:
            raise PermissionError(f"Esta acción requiere rol de {rol.value}.")

    @staticmethod
    def _rango_semana(fecha_referencia: date) -> tuple[date, date]:
        inicio = fecha_referencia - timedelta(days=fecha_referencia.weekday())
        fin = inicio + timedelta(days=6)
        return inicio, fin


if __name__ == "__main__":
    sistema = SistemaInasistencias("Colegio Demo")
    coordinador = sistema.crear_coordinador("Coordinación", "coord@colegio.edu")
    docente = sistema.crear_docente(coordinador.id, "Profe Ana", "ana@colegio.edu")
    estudiante = sistema.agregar_estudiante(coordinador.id, "María Pérez", 6, "A")

    sistema.registrar_evento(docente.id, estudiante.id, "llegada_tarde", observacion="Llegó 15 minutos tarde")
    sistema.registrar_evento(docente.id, estudiante.id, "inasistencia", observacion="No asistió a primera hora")

    print(sistema.informe_semanal(coordinador.id))
