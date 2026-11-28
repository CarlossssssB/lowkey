# LowKey · Dashboard de la encuesta

Dashboard de práctica (Proyecto Integrador I, UT Tijuana) sobre la percepción de la marca y la web de LowKey, cerrajería en Tijuana.

> **Datos simulados.** Las 52 respuestas de `data/respuestas.json` se generaron para el ejercicio. No son respuestas de personas reales.

## Qué muestra

- Indicadores: respuestas, % que asocia el logo con cerrajería, facilidad del eslogan e interés en ver el estado del servicio.
- Gráficas por pregunta, filtros por segmento y edad, hallazgos calculados, comentarios y la tabla completa de respuestas.
- Los cambios hechos al formulario original y el motivo de cada uno.

## Usar respuestas reales

1. En Google Forms: **Respuestas → Ver en Hojas de cálculo** y descarga el CSV.
2. Convierte cada fila al formato de `data/respuestas.json` (mismos nombres de campo) y cambia `"simulado"` a `false`.
3. Quita el aviso de "Datos simulados" en `index.html`.

## Verlo en local

```
py -m http.server 5540
```

Abre http://localhost:5540
