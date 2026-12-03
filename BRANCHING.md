# Estrategia de ramas

```
feature/* · fix/* · chore/* · docs/* · refactor/* · test/*
        │  PR (squash)
        ▼
       dev  ───────── PR ─────────▶  staging  ───────── PR ─────────▶  main
  (integración)                    (pre-producción / QA)              (producción)
                                                                        ▲
                                              hotfix/*  ───── PR ──────┘
                                              (después: PR main → staging y main → dev)
```

## Ramas permanentes

| Rama | Qué es | Recibe PRs **solo** desde | Cómo se fusiona |
|---|---|---|---|
| `main` | Producción. Lo que está aquí está publicado. | `staging`, `hotfix/*` | Merge commit |
| `staging` | Pre-producción: se prueba antes de publicar. | `dev`, `main` (para sincronizar después de un hotfix) | Merge commit |
| `dev` | Integración diaria. **Es la rama por defecto del repo.** | ramas de tarea, `main` (para sincronizar) | Squash |

**Reglas en las tres ramas** (rulesets de GitHub, sin excepciones, ni siquiera para administradores):
- No se puede hacer push directo: todo entra por Pull Request.
- No se puede hacer force-push ni borrar la rama.
- El check **`branch-policy`** tiene que pasar. Valida que el PR venga de la rama permitida, así que, por ejemplo, un `feature/*` → `main` o un `dev` → `main` se rechazan.
- Las conversaciones del PR tienen que estar resueltas.
- Aprobaciones requeridas: **0** por ahora, porque con una sola persona no te puedes aprobar a ti mismo. Cuando se sume alguien al equipo, súbelo a 1 en *Settings → Rules*.

## Ramas de tarea

Siempre salen de `dev` y vuelven a `dev`:

| Prefijo | Para qué | Ejemplo |
|---|---|---|
| `feature/` | Funcionalidad nueva | `feature/reserva-con-transferencia` |
| `fix/` | Corrección de un bug | `fix/serie-viajes-diarios-null` |
| `chore/` | Configuración, dependencias, CI | `chore/actualizar-gitignore` |
| `docs/` | Solo documentación | `docs/pricing-margen-real` |
| `refactor/` | Cambio interno sin cambiar el comportamiento | `refactor/store-por-modulos` |
| `test/` | Pruebas | `test/smoke-pantallas` |

El nombre va en minúsculas, con guiones y sin espacios ni acentos. El check lo valida.

```bash
git switch dev && git pull
git switch -c feature/mi-cambio
# ... commits ...
git push -u origin feature/mi-cambio
gh pr create --base dev --fill
```

## Publicar a producción

```bash
# 1. Pasar lo de dev a pre-producción
gh pr create --base staging --head dev --title "Release: <resumen>"
# 2. Probar en staging. Si todo está bien:
gh pr create --base main --head staging --title "Publicar: <resumen>"
```

`dev` → `staging` → `main` se fusionan con **merge commit** (no con squash). Así las tres ramas comparten historial y no aparecen conflictos falsos en el siguiente release.

## Hotfix (algo urgente en producción)

```bash
git switch main && git pull
git switch -c hotfix/descripcion-corta
# ... arreglo ...
gh pr create --base main --fill
# Después del merge, sincronizar las otras ramas:
gh pr create --base staging --head main --title "Sync hotfix a staging"
gh pr create --base dev --head main --title "Sync hotfix a dev"
```

## Commits

Se usa [Conventional Commits](https://www.conventionalcommits.org/es/): `feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`, `refactor: ...`. Como `dev` hace squash, el título del PR se convierte en el commit, así que conviene que el título siga este formato.

## Secretos

Nunca se commitea un `.env`: está en `.gitignore`. Si hace falta documentar variables, se agrega un `.env.example` sin valores reales.
