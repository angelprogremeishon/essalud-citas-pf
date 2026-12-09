# Sistema de Gestión de Citas Médicas - EsSalud (API REST)

API REST con Spring Boot 4, JPA/Hibernate, MySQL 8 y Spring Security (JWT). El contrato de endpoints está en `../API_CONTRACT.md`.

## Requisitos

- Java 21 y Docker Desktop (solo para MySQL; las pruebas no lo necesitan).
- No requiere Maven instalado: se usa `./mvnw` (`mvnw.cmd` en cmd/PowerShell).

## Ejecución local

```bash
# 1. MySQL (crea bd_citas_essalud y carga db/01_schema.sql y db/02_datos_prueba.sql)
docker compose up -d mysql

# 2. Backend en http://localhost:8080
./mvnw spring-boot:run
```

Alternativa con contenedor del backend: `docker compose --profile app up --build`.
Reinicio de la base desde cero: `docker compose down -v && docker compose up -d mysql`.

## Variables de entorno

| Variable | Valor por defecto |
|----------|-------------------|
| `DB_URL` | `jdbc:mysql://localhost:3306/bd_citas_essalud?serverTimezone=America/Lima&useUnicode=true&characterEncoding=UTF-8` |
| `DB_USERNAME` / `DB_PASSWORD` | `root` / `root` |
| `JWT_SECRET` | clave de desarrollo (mínimo 32 caracteres; cambiar en producción) |
| `JWT_EXPIRATION_MINUTES` | `120` |
| `PORT` | `8080` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` (lista separada por comas) |
| `JPA_DDL_AUTO` | `validate` |

## Usuarios de prueba

Contraseña de todos: `Essalud2026`.

| Usuario | Rol |
|---------|-----|
| `admin` | ADMIN |
| `admision01` | ADMISION |
| `programador01` | PROGRAMADOR |
| `medico01` | MEDICO (médico 1) |
| `jefe01` | JEFE_SERVICIO |
| `asegurado01` | ASEGURADO (asegurado 1, DNI 45871236) |

DNI de prueba: `45871236`, `40125987`, `72458963`, `09874512`, `76321458` (VIGENTE) y `43698521` (NO_VIGENTE).

## Documentación y evidencia de la API

- Swagger UI: <http://localhost:8080/swagger-ui.html> (botón *Authorize*: pegar el token obtenido en `POST /api/auth/login`).
- Colección Postman: `postman/EsSalud_Citas.postman_collection.json` (el login guarda el token en la variable `token`; ejecutar las carpetas en orden).

## Pruebas

```bash
./mvnw test
```

Usan el perfil `test` con H2 en memoria (modo MySQL) y datos de `src/test/resources/data.sql`; no requieren Docker.

- Unitarias (Mockito): `CitaServiceImplTest`, `AgendaServiceImplTest`, `AtencionServiceImplTest`.
- Integración (MockMvc + seguridad real): `ApiIntegrationTest` (login, 401/403, registro de cita 201/409, validación 400, anulación con lista de espera, reportes).

## Arquitectura (`pe.essalud.citas`)

| Paquete | Rol |
|---------|-----|
| `controlador` | `@RestController` y DTO de entrada con Bean Validation |
| `dto` | Records de solicitud y respuesta |
| `servicio`, `servicio/impl` | Interfaces y reglas de negocio con `@Transactional` |
| `dao`, `dao/impl` | Patrón DAO explícito; implementaciones JPA con `EntityManager` y JPQL |
| `modelo` | Entidades JPA y enumeraciones |
| `seguridad`, `configuracion` | JWT (HS256), BCrypt, roles, CORS, OpenAPI |
| `excepcion` | `ReglaNegocioException` (409) y `@RestControllerAdvice` con el sobre de error |

Flujo: `Controlador -> Servicio -> DAO -> MySQL`. Las notificaciones (CUS-11) son simuladas: se persisten como `ENVIADA` y se registran en el log.
