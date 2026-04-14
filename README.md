## Tarea en clase - Pruebas

Cada estudiante debe implementar pruebas unitarias y pruebas E2E siguiendo los criterios de abajo.

### 1) Pruebas unitarias de servicios (Jest)

- Deben usar `Jest` con `Test.createTestingModule`.
- Deben mockear los repositorios con `getRepositoryToken(...)` y `useValue`.
- Deben incluir, como minimo, una prueba positiva por cada metodo de los servicios de:
	- `user`
	- `role`
	- `permission`
	- `role-permission`
- Como referencia, sigan el mismo enfoque aplicado en `user` para los metodos `findAll` y `create`.

### 2) Cobertura minima

- La cobertura de pruebas para los **servicios** debe ser **superior al 75%**.
- Pueden validar con:

```bash
npm run test:cov
```

### 3) Pruebas E2E (Supertest)

- Deben usar `Supertest` contra la aplicacion real (`AppModule`) con autenticacion JWT.
- Solo se requiere **una prueba E2E positiva** para cada uno de estos metodos:
	- `create`
	- `findAll`
