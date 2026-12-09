import json, random, urllib.request, urllib.error, datetime, sys

BASE = "http://localhost:8080/api"
results = []
SUF = str(random.randint(100,999))
CMP = "09" + str(random.randint(1000,9999))

def call(method, path, token=None, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(req) as r:
            raw = r.read().decode()
            return r.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read().decode()
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, raw

def check(name, status, expected, body=None):
    ok = status == expected
    results.append((ok, name, status, expected))
    msg = ""
    if not ok:
        msg = " -> " + json.dumps(body, ensure_ascii=False)[:300]
    print(("PASS" if ok else "FAIL"), f"[{status} vs {expected}]", name, msg)

def login(u):
    s, b = call("POST", "/auth/login", body={"username": u, "password": "Essalud2026"})
    check(f"CUS-01 login {u}", s, 200, b)
    return b.get("token") if isinstance(b, dict) else None

s, b = call("POST", "/auth/login", body={"username": "admin", "password": "mala"})
check("CUS-01 login bad password -> 401", s, 401, b)
s, b = call("GET", "/citas")
check("No token -> 401", s, 401, b)

T = {u: login(u) for u in ["admin", "admision01", "programador01", "medico01", "jefe01", "asegurado01"]}
s, me = call("GET", "/auth/me", T["asegurado01"])
check("GET /auth/me asegurado", s, 200, me)
dni_aseg = me.get("numeroDocumento") if isinstance(me, dict) else None
print("   asegurado01 documento:", dni_aseg)

# CUS-02
s, esp = call("GET", "/especialidades?soloActivas=true", T["admision01"]); check("CUS-02 list especialidades", s, 200, esp)
s, nueva = call("POST", "/especialidades", T["admin"], {"nombre": "Dermatologia E2E " + SUF, "descripcion": "Prueba", "activo": True}); check("CUS-02 create especialidad", s, 201, nueva)
s, b = call("POST", "/especialidades", T["admision01"], {"nombre": "X", "descripcion": "x"}); check("CUS-02 create especialidad wrong role -> 403", s, 403, b)
s, b = call("POST", "/medicos", T["admin"], {"cmp": "", "nombres": "", "apellidos": "", "idEspecialidad": None, "idCentro": None}); check("CUS-02 create medico invalid -> 400", s, 400, b)
if s == 400: print("   fieldErrors:", b.get("fieldErrors"))
s, med = call("POST", "/medicos", T["admin"], {"cmp": CMP, "nombres": "Carla", "apellidos": "Prueba E2E", "idEspecialidad": nueva["idEspecialidad"], "idCentro": 1}); check("CUS-02 create medico", s, 201, med)
s, b = call("POST", "/medicos", T["admin"], {"cmp": CMP, "nombres": "Dup", "apellidos": "Dup", "idEspecialidad": 1, "idCentro": 1}); check("CUS-02 duplicate CMP -> 409", s, 409, b)
s, b = call("PUT", f"/medicos/{med['idMedico']}", T["admin"], {"cmp": CMP, "nombres": "Carla Maria", "apellidos": "Prueba E2E", "idEspecialidad": nueva["idEspecialidad"], "idCentro": 1}); check("CUS-02 update medico", s, 200, b)

# CUS-03
fecha = (datetime.date.today() + datetime.timedelta(days=5)).isoformat()
s, cons = call("GET", "/consultorios?idCentro=1", T["programador01"]); check("CUS-03 list consultorios", s, 200, cons)
s, ag = call("POST", "/agendas", T["programador01"], {"fecha": fecha, "turno": "MANANA", "horaInicio": "08:00", "horaFin": "10:00", "minutosPorCupo": 30, "idMedico": med["idMedico"], "idConsultorio": cons[0]["idConsultorio"]}); check("CUS-03 create agenda", s, 201, ag)
print("   cuposTotales:", ag.get("cuposTotales") if isinstance(ag, dict) else ag)
s, b = call("POST", "/agendas", T["programador01"], {"fecha": fecha, "turno": "MANANA", "horaInicio": "08:00", "horaFin": "10:00", "minutosPorCupo": 30, "idMedico": med["idMedico"], "idConsultorio": cons[0]["idConsultorio"]}); check("CUS-03 duplicate agenda -> 409", s, 409, b)
s, b = call("POST", "/agendas", T["programador01"], {"fecha": "2020-01-01", "turno": "TARDE", "horaInicio": "14:00", "horaFin": "16:00", "minutosPorCupo": 30, "idMedico": med["idMedico"], "idConsultorio": cons[0]["idConsultorio"]}); check("CUS-03 past date -> 409/400", s, s if s in (400, 409) else 409, b)
s, b = call("PATCH", f"/agendas/{ag['idAgenda']}/publicar", T["programador01"]); check("CUS-03 publish agenda", s, 200, b)

# CUS-13
s, b = call("POST", f"/agendas/{ag['idAgenda']}/cupos-adicionales", T["jefe01"], {"horaInicio": "10:00", "horaFin": "10:30"}); check("CUS-13 cupo adicional", s, 201, b)

# CUS-04
s, b = call("GET", f"/asegurados/{dni_aseg}/acreditacion", T["admision01"]); check("CUS-04 acreditacion vigente", s, 200, b)
s, b = call("GET", "/asegurados/99999999/acreditacion", T["admision01"]); check("CUS-04 unknown doc -> 404", s, 404, b)

# CUS-05
s, cupos = call("GET", f"/cupos/disponibles?idEspecialidad={nueva['idEspecialidad']}", T["asegurado01"]); check("CUS-05 disponibilidad", s, 200, cupos)
print("   cupos libres:", len(cupos) if isinstance(cupos, list) else cupos)

# CUS-06
s, cita = call("POST", "/citas", T["asegurado01"], {"numeroDocumento": dni_aseg, "idCupo": cupos[0]["idCupo"], "canal": "WEB"}); check("CUS-06 registrar cita (asegurado)", s, 201, cita)
s, b = call("POST", "/citas", T["admision01"], {"numeroDocumento": dni_aseg, "idCupo": cupos[0]["idCupo"], "canal": "PRESENCIAL"}); check("CUS-06 cupo ocupado -> 409", s, 409, b)
s, b = call("POST", "/citas", T["admision01"], {"numeroDocumento": dni_aseg, "idCupo": cupos[1]["idCupo"], "canal": "PRESENCIAL"}); check("CUS-06 misma especialidad -> 409", s, 409, b)
s, b = call("POST", "/citas", T["admision01"], {"canal": "PRESENCIAL"}); check("CUS-06 invalid body -> 400", s, 400, b)

# CUS-07
s, b = call("GET", f"/citas/{cita['idCita']}/constancia", T["asegurado01"]); check("CUS-07 constancia", s, 200, b)

# CUS-08
s, b = call("PATCH", f"/citas/{cita['idCita']}/reprogramar", T["asegurado01"], {"idCupoNuevo": cupos[2]["idCupo"], "motivo": "Cruce de horario laboral"}); check("CUS-08 reprogramar", s, 200, b)
print("   estado:", b.get("estado") if isinstance(b, dict) else b)

# CUS-10 (another asegurado waits for the same especialidad)
s, lista = call("GET", "/lista-espera?estado=PENDIENTE", T["admision01"]); check("CUS-10 list lista espera", s, 200, lista)
s, acs = call("GET", "/citas", T["admision01"]); check("Citas list admision", s, 200, acs)
otro_doc = "40125987"
s, le = call("POST", "/lista-espera", T["admision01"], {"numeroDocumento": otro_doc, "idEspecialidad": nueva["idEspecialidad"], "prioridad": 3}); check("CUS-10 register lista espera", s, 201, le)

# CUS-09 -> reassigns to waiting list
s, b = call("PATCH", f"/citas/{cita['idCita']}/anular", T["asegurado01"], {"motivo": "Ya no puedo asistir a la cita"}); check("CUS-09 anular", s, 200, b)
s, le2 = call("GET", f"/lista-espera?idEspecialidad={nueva['idEspecialidad']}", T["admision01"])
asignada = [x for x in le2 if x["estado"] == "ASIGNADA"] if isinstance(le2, list) else []
check("CUS-09/10 freed cupo assigned to waiting list", 200 if asignada else 0, 200, le2)

# CUS-11
s, b = call("GET", f"/notificaciones?idCita={cita['idCita']}", T["admision01"]); check("CUS-11 notificaciones", s, 200, b)
print("   tipos:", [n["tipo"] for n in b] if isinstance(b, list) else b)

# CUS-12
s, cita2 = call("POST", "/citas", T["admision01"], {"numeroDocumento": dni_aseg, "idCupo": cupos[3]["idCupo"], "canal": "PRESENCIAL"}); check("CUS-06 registrar cita (admision)", s, 201, cita2)
s, pend = call("GET", "/atenciones/pendientes", T["medico01"]); check("CUS-12 pendientes medico", s, 200, pend)
s, b = call("POST", "/atenciones", T["admin"], {"idCita": cita2["idCita"], "asistio": True, "diagnosticoCie10": "L20.9", "observacion": "Control"}); check("CUS-12 registrar atencion", s, 201, b)
s, b = call("POST", "/atenciones", T["admin"], {"idCita": cita2["idCita"], "asistio": True}); check("CUS-12 duplicate -> 409", s, 409, b)

# CUS-14
s, b = call("GET", "/reportes/resumen", T["jefe01"]); check("CUS-14 reportes", s, 200, b)
s, b2 = call("GET", "/reportes/resumen", T["asegurado01"]); check("CUS-14 wrong role -> 403", s, 403, b2)
print("   resumen:", json.dumps(b, ensure_ascii=False)[:300])

# CUS-15
s, rec = call("POST", "/reclamos", T["asegurado01"], {"numeroDocumento": dni_aseg, "descripcion": "Demora en la atencion del consultorio"}); check("CUS-15 registrar reclamo", s, 201, rec)
s, b = call("PATCH", f"/reclamos/{rec['idReclamo']}/responder", T["admision01"], {"respuesta": "Se coordino con el servicio", "estado": "RESUELTO"}); check("CUS-15 responder reclamo", s, 200, b)

# cleanup soft delete
s, b = call("DELETE", f"/medicos/{med['idMedico']}", T["admin"]); check("CUS-02 logical delete medico", s, 204, b)

passed = sum(1 for r in results if r[0])
print(f"\nTOTAL: {passed}/{len(results)} PASS")
sys.exit(0 if passed == len(results) else 1)
