# UI Test Cases - SauceDemo (Gherkin + JIRA/Xray format)

> **App Under Test**: https://www.saucedemo.com
> **Framework**: Playwright + TypeScript + Page Object Model
> **Principio de diseño**: Cada caso tiene precondiciones claras, steps atómicos, dato de prueba explícito y resultado medible. Los 10 casos evitan escenarios de login (por requerimiento del challenge).

| ID       | Título                                                    | Prioridad | Tipo     | Automatizado |
| -------- | --------------------------------------------------------- | --------- | -------- | ------------ |
| TC-UI-01 | Agregar un producto al carrito desde inventario           | High      | Positivo | No           |
| TC-UI-02 | Agregar múltiples productos al carrito actualiza el badge | High      | Positivo | **Sí**       |
| TC-UI-03 | Remover un producto desde la página del carrito           | High      | Positivo | **Sí**       |
| TC-UI-04 | Ordenar productos por precio ascendente                   | Medium    | Positivo | **Sí**       |
| TC-UI-05 | Ordenar productos por nombre Z-A                          | Medium    | Positivo | No           |
| TC-UI-06 | Navegar al detalle de un producto y volver                | Medium    | Positivo | No           |
| TC-UI-07 | Completar compra end-to-end (happy path)                  | Critical  | Positivo | **Sí**       |
| TC-UI-08 | Checkout bloquea cuando el formulario está vacío          | High      | Negativo | **Sí**       |
| TC-UI-09 | Checkout falla si falta el apellido                       | Medium    | Negativo | No           |
| TC-UI-10 | Logout desde el burger menu vuelve al login               | High      | Positivo | **Sí**       |

---

## TC-UI-01 — Agregar un producto al carrito desde inventario

```gherkin
Feature: Gestión del carrito de compras
  Como usuario estándar
  Quiero agregar productos al carrito
  Para poder comprarlos posteriormente

  Scenario: Agregar un único producto al carrito desde el listado
    Given que inicié sesión como "standard_user"
    And estoy en la página de inventario
    When hago click en "Add to cart" del producto "Sauce Labs Backpack"
    Then el botón cambia a "Remove"
    And el badge del carrito muestra "1"
```

## TC-UI-02 — Agregar múltiples productos al carrito actualiza el badge ✅ Automatizado

```gherkin
Scenario: El contador del carrito refleja la cantidad total de productos agregados
  Given que inicié sesión como "standard_user"
  And estoy en la página de inventario
  When agrego los siguientes productos al carrito:
    | Sauce Labs Backpack   |
    | Sauce Labs Bike Light |
    | Sauce Labs Bolt T-Shirt |
  Then el badge del carrito muestra "3"
```

## TC-UI-03 — Remover un producto desde la página del carrito ✅ Automatizado

```gherkin
Scenario: Remover un ítem desde el carrito lo quita de la lista
  Given que tengo "Sauce Labs Backpack" y "Sauce Labs Fleece Jacket" en el carrito
  And estoy en la página del carrito
  When hago click en "Remove" del producto "Sauce Labs Backpack"
  Then el producto deja de mostrarse en la lista
  And el badge del carrito muestra "1"
```

## TC-UI-04 — Ordenar productos por precio ascendente ✅ Automatizado

```gherkin
Scenario: Orden por precio de menor a mayor
  Given que estoy en la página de inventario
  When selecciono la opción "Price (low to high)" en el dropdown de ordenamiento
  Then los precios mostrados están ordenados de menor a mayor
```

## TC-UI-05 — Ordenar productos por nombre Z-A

```gherkin
Scenario: Orden alfabético descendente por nombre
  Given que estoy en la página de inventario
  When selecciono la opción "Name (Z to A)" en el dropdown de ordenamiento
  Then los nombres de producto están ordenados de Z a A
```

## TC-UI-06 — Navegar al detalle de un producto y volver

```gherkin
Scenario: Detalle del producto muestra el mismo título y precio que el listado
  Given que estoy en la página de inventario
  When hago click en el nombre "Sauce Labs Backpack"
  Then la URL contiene "/inventory-item.html"
  And el título y precio mostrados coinciden con los del listado
  When hago click en "Back to products"
  Then vuelvo a la página de inventario
```

## TC-UI-07 — Compra end-to-end (happy path) ✅ Automatizado

```gherkin
Scenario: Flujo completo de compra exitoso
  Given que inicié sesión como "standard_user"
  And agregué "Sauce Labs Backpack" al carrito
  When voy a la página del carrito y hago click en "Checkout"
  And completo el formulario con firstName="Ada", lastName="Lovelace", postalCode="M5V-2T6"
  And hago click en "Continue"
  And verifico que el total sea >= al subtotal
  And hago click en "Finish"
  Then veo el mensaje "Thank you for your order!"
  And el botón "Back Home" está visible
```

## TC-UI-08 — Checkout con formulario vacío (Negativo) ✅ Automatizado

```gherkin
Scenario: El checkout bloquea el envío si no se completan los campos obligatorios
  Given que tengo un producto en el carrito
  And estoy en "/checkout-step-one.html"
  When dejo todos los campos vacíos
  And hago click en "Continue"
  Then veo el error "Error: First Name is required"
  And la URL no cambia al paso 2
```

## TC-UI-09 — Checkout sin apellido (Negativo)

```gherkin
Scenario: El checkout indica el campo faltante cuando solo falta el apellido
  Given que estoy en "/checkout-step-one.html" con un producto en el carrito
  When completo firstName="Grace" y postalCode="10001" sin apellido
  And hago click en "Continue"
  Then veo el error "Error: Last Name is required"
```

## TC-UI-10 — Logout desde el burger menu ✅ Automatizado

```gherkin
Scenario: Cerrar sesión redirige al formulario de login
  Given que inicié sesión como "standard_user"
  When abro el burger menu
  And hago click en "Logout"
  Then la URL vuelve a la raíz "/"
  And se muestra el formulario de login
```
