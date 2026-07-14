# Refactor SOLID y composición de componentes

## Objetivo

Mantener intactos el diseño y las interacciones del portfolio mientras se elimina el componente monolítico. Cada fichero contendrá como máximo un componente React.

## Arquitectura

`App.tsx` actúa como composition root: importa el contenido y lo inyecta en las cinco secciones. Las secciones viven agrupadas por feature y componen componentes de menor tamaño. Los elementos transversales (`FadeIn`, `Magnet` y botones) viven en `components/ui`. Los contratos de datos se centralizan en `types/content.ts`, mientras que cada dataset permanece en un módulo independiente dentro de `data`.

Esta distribución aplica responsabilidad única a componentes y módulos, mantiene las secciones abiertas a nuevos datos sin modificación interna, evita jerarquías de herencia y usa props pequeñas y específicas. Los componentes dependen de contratos y contenido inyectado, no de datasets globales concretos.

## Validación

La refactorización debe conservar las clases, URLs, offsets y transiciones actuales. Se verificará que cada `.tsx` declare un único componente, que no existan listeners sin limpieza y que TypeScript, ESLint y React Doctor pasen cuando el runtime esté disponible.
