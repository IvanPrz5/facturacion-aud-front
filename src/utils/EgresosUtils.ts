export class EgresosUtils {
  serviciosOrProductos = ["SERVICIO", "PRODUCTO"];

  productos = [
    "ARTICULOS DE LIMPIEZA",
    "ENERGIA ELECTRICA",
    "COMBUSTIBLE",
    "REFACCIONES",
    "OTROS",
  ];

  servicios = [
    "MANTENIMIENTO",
    "CONTABILIDAD",
    "TRANSPORTE",
    "ALQUILER",
    "OTROS",
  ];

  tipoPersona = ["FISICA", "MORAL"];

  years = [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];

  month = [
    { num: 1, mes: "Enero" },
    { num: 2, mes: "Febrero" },
    { num: 3, mes: "Marzo" },
    { num: 4, mes: "Abril" },
    { num: 5, mes: "Mayo" },
    { num: 6, mes: "Junio" },
    { num: 7, mes: "Julio" },
    { num: 8, mes: "Agosto" },
    { num: 9, mes: "Septiembre" },
    { num: 10, mes: "Octubre" },
    { num: 11, mes: "Noviembre" },
    { num: 12, mes: "Diciembre" },
  ];

  formatDate(date: any) {
    const aux = date.toLocaleString("en-GB").replace(" ", " ");
    const fecha = aux.substring(0, aux.length - 3);
    return fecha;
  }
}
