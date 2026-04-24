# API Test Cases - DummyJSON (Gherkin + JIRA/Xray format)

> **API Under Test**: https://dummyjson.com
> **Framework**: Playwright API Testing + TypeScript + Zod schema validation
> **Cobertura**: Autenticación, Productos, Usuarios, Paginación, CRUD, contract (schema).

| ID        | Título                                     | Prioridad | Tipo     | Automatizado |
| --------- | ------------------------------------------ | --------- | -------- | ------------ |
| TC-API-01 | Login con credenciales válidas             | Critical  | Positivo | **Sí**       |
| TC-API-02 | Login con credenciales inválidas           | High      | Negativo | No           |
| TC-API-03 | Listado de productos por defecto           | Medium    | Positivo | No           |
| TC-API-04 | Paginación real (limit=5, skip=10)         | High      | Positivo | **Sí**       |
| TC-API-05 | Obtener producto por ID existente          | Medium    | Positivo | No           |
| TC-API-06 | Producto con ID inexistente retorna 404    | High      | Negativo | **Sí**       |
| TC-API-07 | Crear producto con POST /products/add      | High      | Positivo | **Sí**       |
| TC-API-08 | Actualizar producto con PUT                | Medium    | Positivo | **Sí**       |
| TC-API-09 | Eliminar producto retorna flag `isDeleted` | Medium    | Positivo | No           |
| TC-API-10 | Listado paginado de usuarios               | Medium    | Positivo | **Sí**       |

---

## TC-API-01 — Login válido ✅ Automatizado

```gherkin
Feature: Autenticación de usuarios
  Como consumidor de la API
  Quiero autenticarme con credenciales correctas
  Para obtener un access token de corta duración

  Scenario: Login exitoso retorna tokens y datos del usuario
    Given el endpoint "POST /auth/login"
    When envío el body { username: "emilys", password: "emilyspass", expiresInMins: 30 }
    Then la respuesta es 200 OK
    And el cuerpo cumple el schema AuthLoginResponseSchema
    And el campo "username" es "emilys"
    And el campo "accessToken" tiene al menos 10 caracteres
```

## TC-API-02 — Login con credenciales inválidas (Negativo)

```gherkin
Scenario: Credenciales inválidas devuelven 400
  Given el endpoint "POST /auth/login"
  When envío el body { username: "emilys", password: "wrong-password" }
  Then la respuesta es 400
  And el cuerpo contiene message="Invalid credentials"
```

## TC-API-03 — GET /products con respuesta por defecto

```gherkin
Scenario: Listado sin parámetros retorna la primera página
  Given el endpoint "GET /products"
  When hago un GET sin parámetros de paginación
  Then la respuesta es 200
  And el cuerpo cumple el schema ProductListSchema
  And el campo "limit" es 30
  And el campo "skip" es 0
```

## TC-API-04 — Paginación real ✅ Automatizado

```gherkin
Scenario: limit=5 y skip=10 son respetados por la API
  Given el endpoint "GET /products"
  When hago GET con query "limit=5&skip=10"
  Then la respuesta es 200
  And el array "products" tiene exactamente 5 elementos
  And el campo "skip" es 10
  And el campo "limit" es 5
  And el campo "total" es mayor a skip+limit
```

## TC-API-05 — Producto por ID existente

```gherkin
Scenario: GET /products/1 devuelve el producto correcto
  Given el endpoint "GET /products/{id}"
  When hago GET con id=1
  Then la respuesta es 200
  And el cuerpo cumple ProductSchema
  And el campo "id" es 1
```

## TC-API-06 — Producto inexistente retorna 404 ✅ Automatizado

```gherkin
Scenario: ID no existente retorna 404 con message descriptivo
  Given el endpoint "GET /products/{id}"
  When hago GET con id=999999
  Then la respuesta es 404
  And el campo "message" coincide con /not found/i
```

## TC-API-07 — POST /products/add ✅ Automatizado

```gherkin
Scenario: Crear producto devuelve id y refleja los campos enviados
  Given el endpoint "POST /products/add"
  When envío el body:
    | title       | VMetrix Smoke Laptop |
    | price       | 1999.99              |
    | description | ...                  |
    | category    | laptops              |
    | brand       | VMetrix              |
    | stock       | 42                   |
  Then la respuesta es 201
  And el cuerpo cumple ProductSchema
  And el campo "id" es mayor a 0
  And el campo "title" coincide con el enviado
  And el campo "price" coincide con el enviado
```

## TC-API-08 — PUT /products/1 ✅ Automatizado

```gherkin
Scenario: Actualizar producto devuelve los campos modificados
  Given el endpoint "PUT /products/{id}"
  When hago PUT a id=1 con body { title: "Updated by VMetrix QA" }
  Then la respuesta es 200
  And el campo "id" es 1
  And el campo "title" es "Updated by VMetrix QA"
```

## TC-API-09 — DELETE /products/1

```gherkin
Scenario: Eliminar producto retorna flag isDeleted
  Given el endpoint "DELETE /products/{id}"
  When hago DELETE a id=1
  Then la respuesta es 200
  And el campo "isDeleted" es true
  And el campo "deletedOn" es un ISO timestamp válido
```

## TC-API-10 — GET /users paginado ✅ Automatizado

```gherkin
Scenario: Listado paginado de usuarios respeta limit y skip
  Given el endpoint "GET /users"
  When hago GET con query "limit=10&skip=0"
  Then la respuesta es 200
  And el array "users" tiene exactamente 10 elementos
  And cada usuario tiene un email con "@"
  And cada usuario tiene firstName no vacío
```
