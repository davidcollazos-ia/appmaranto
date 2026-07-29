import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = path.resolve("outputs/campamento");
await fs.mkdir(outputDir, { recursive: true });

const workbook = Workbook.create();
const agenda = workbook.worksheets.add("AGENDA");
const bloques = workbook.worksheets.add("BLOQUES");
const config = workbook.worksheets.add("CONFIGURACIÓN");

const navy = "#174A5B";
const green = "#5C8D5A";
const cream = "#F6F1E5";
const paleGreen = "#E8F1E7";
const lightBlue = "#E7F1F5";
const border = "#CBD5D9";
const white = "#FFFFFF";
const muted = "#52666E";

// AGENDA
agenda.showGridLines = false;
agenda.getRange("A1:N1").merge();
agenda.getRange("A1").values = [["AGENDA DEL CAMPAMENTO SCOUT"]];
agenda.getRange("A1:N1").format = {
  fill: navy,
  font: { bold: true, color: white, size: 16 },
  horizontalAlignment: "center",
  verticalAlignment: "center",
};
agenda.getRange("A1:N1").format.rowHeight = 34;

agenda.getRange("A2:N2").merge();
agenda.getRange("A2").values = [[
  "Una fila por actividad. Marca «Sí» en todas las unidades que participen. Si ocupa varios bloques, selecciona el primero y el último."
]];
agenda.getRange("A2:N2").format = {
  fill: cream,
  font: { italic: true, color: muted, size: 10 },
  wrapText: true,
  verticalAlignment: "center",
};
agenda.getRange("A2:N2").format.rowHeight = 32;

const agendaHeaders = [[
  "Fecha", "Bloque de inicio", "Bloque de finalización", "Actividad",
  "Manada", "Sección Scout", "Escultas", "Rovers",
  "Descripción", "Lugar", "Responsables", "Material", "Observaciones", "Estado"
]];
agenda.getRange("A3:N3").values = agendaHeaders;
agenda.getRange("A3:N3").format = {
  fill: green,
  font: { bold: true, color: white },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
  borders: { preset: "outside", style: "thin", color: border },
};
agenda.getRange("A3:N3").format.rowHeight = 30;

agenda.getRange("A4:N203").format = {
  verticalAlignment: "center",
  borders: {
    insideHorizontal: { style: "thin", color: "#E5EAEC" },
    insideVertical: { style: "thin", color: "#E5EAEC" },
  },
};
agenda.getRange("A4:A203").format.numberFormat = "dd/mm/yyyy";
agenda.getRange("B4:B203").dataValidation = {
  rule: { type: "list", formula1: "'BLOQUES'!$B$4:$B$14" }
};
agenda.getRange("C4:C203").dataValidation = {
  rule: { type: "list", formula1: "'BLOQUES'!$B$4:$B$14" }
};
for (const col of ["E", "F", "G", "H"]) {
  agenda.getRange(`${col}4:${col}203`).dataValidation = {
    rule: { type: "list", values: ["Sí"] }
  };
  agenda.getRange(`${col}4:${col}203`).format.horizontalAlignment = "center";
}
agenda.getRange("N4:N203").dataValidation = {
  rule: { type: "list", formula1: "'CONFIGURACIÓN'!$A$10:$A$13" }
};
agenda.getRange("I4:N203").format.wrapText = true;

agenda.getRange("A4:N4").values = [[
  new Date(2026, 7, 5), "Mañana 1", "Mañana 2", "Gran juego del bosque",
  "Sí", "Sí", null, null,
  "Actividad conjunta de orientación y pruebas por equipos.", "Bosque",
  "Equipo de Manada y Sección Scout", "Mapas, cuerdas y agua",
  "Llevar cantimplora y gorra.", "Confirmada"
]];
agenda.getRange("A5:N5").values = [[
  new Date(2026, 7, 5), "Actividad nocturna", "Actividad nocturna", "Velada de grupo",
  "Sí", "Sí", "Sí", "Sí",
  "Velada conjunta de todas las unidades.", "Campamento",
  "Equipo de responsables", "Linternas", null, "Planificada"
]];
agenda.getRange("A4:N5").format.fill = "#FAFCFC";

agenda.getRange("A4:N203").conditionalFormats.addCustom("=$N4=\"Cancelada\"", {
  fill: "#FDECEC", font: { color: "#9B2C2C", italic: true }
});
agenda.getRange("A4:N203").conditionalFormats.addCustom("=$N4=\"Modificada\"", {
  fill: "#FFF4D6"
});
agenda.getRange("A4:N203").conditionalFormats.addCustom("=$N4=\"Confirmada\"", {
  fill: "#EBF6EA"
});

agenda.freezePanes.freezeRows(3);
agenda.getRange("A3:N203").format.autofitColumns();
const agendaWidths = {
  A: 88, B: 145, C: 145, D: 190, E: 72, F: 105, G: 72, H: 72,
  I: 260, J: 130, K: 180, L: 180, M: 210, N: 105
};
for (const [col, width] of Object.entries(agendaWidths)) {
  agenda.getRange(`${col}:${col}`).format.columnWidthPx = width;
}

// BLOQUES
bloques.showGridLines = false;
bloques.getRange("A1:D1").merge();
bloques.getRange("A1").values = [["BLOQUES DE LA JORNADA"]];
bloques.getRange("A1:D1").format = {
  fill: navy, font: { bold: true, color: white, size: 16 },
  horizontalAlignment: "center", verticalAlignment: "center"
};
bloques.getRange("A1:D1").format.rowHeight = 34;
bloques.getRange("A2:D2").merge();
bloques.getRange("A2").values = [[
  "Modifica los horarios si es necesario. El orden determina cómo se representan los bloques en la agenda."
]];
bloques.getRange("A2:D2").format = {
  fill: cream, font: { italic: true, color: muted }, wrapText: true
};
bloques.getRange("A3:D3").values = [["Orden", "Nombre", "Hora de inicio", "Hora de finalización"]];
bloques.getRange("A3:D3").format = {
  fill: green, font: { bold: true, color: white },
  horizontalAlignment: "center", wrapText: true
};
const blockRows = [
  [1, "Desayuno y aseo", 8 / 24, 9.5 / 24],
  [2, "Mañana 1", 9.5 / 24, 11.25 / 24],
  [3, "Almuerzo", 11.25 / 24, 11.75 / 24],
  [4, "Mañana 2", 11.75 / 24, 13.5 / 24],
  [5, "Comida", 13.5 / 24, 15 / 24],
  [6, "Tiempo libre", 15 / 24, 16.5 / 24],
  [7, "Tarde 1", 16.5 / 24, 18 / 24],
  [8, "Merienda", 18 / 24, 18.5 / 24],
  [9, "Tarde 2", 18.5 / 24, 20.5 / 24],
  [10, "Cena", 20.5 / 24, 22 / 24],
  [11, "Actividad nocturna", 22 / 24, 23.5 / 24],
];
bloques.getRange("A4:D14").values = blockRows;
bloques.getRange("C4:D14").format.numberFormat = "hh:mm";
bloques.getRange("A4:A14").format.horizontalAlignment = "center";
bloques.getRange("A4:D14").format = {
  ...bloques.getRange("A4:D14").format,
  borders: { insideHorizontal: { style: "thin", color: border } },
  verticalAlignment: "center"
};
bloques.getRange("A4:D14").conditionalFormats.addCustom("=MOD($A4,2)=0", { fill: lightBlue });
bloques.freezePanes.freezeRows(3);
bloques.getRange("A:A").format.columnWidthPx = 65;
bloques.getRange("B:B").format.columnWidthPx = 210;
bloques.getRange("C:D").format.columnWidthPx = 125;

// CONFIGURACIÓN
config.showGridLines = false;
config.getRange("A1:C1").merge();
config.getRange("A1").values = [["CONFIGURACIÓN"]];
config.getRange("A1:C1").format = {
  fill: navy, font: { bold: true, color: white, size: 16 },
  horizontalAlignment: "center", verticalAlignment: "center"
};
config.getRange("A1:C1").format.rowHeight = 34;
config.getRange("A3:C3").values = [["Unidades", "Color orientativo", "Orden"]];
config.getRange("A3:C3").format = {
  fill: green, font: { bold: true, color: white }, horizontalAlignment: "center"
};
config.getRange("A4:C7").values = [
  ["Manada", "Amarillo", 1],
  ["Sección Scout", "Verde", 2],
  ["Escultas", "Azul", 3],
  ["Rovers", "Rojo", 4],
];
config.getRange("A4:C7").format.borders = {
  insideHorizontal: { style: "thin", color: border }
};
config.getRange("B4").format.fill = "#F4C542";
config.getRange("B5").format.fill = "#4CAF50";
config.getRange("B6").format.fill = "#1976D2";
config.getRange("B6").format.font = { color: white };
config.getRange("B7").format.fill = "#D32F2F";
config.getRange("B7").format.font = { color: white };

config.getRange("A9").values = [["Estados de la actividad"]];
config.getRange("A9:C9").merge();
config.getRange("A9:C9").format = {
  fill: green, font: { bold: true, color: white }, horizontalAlignment: "center"
};
config.getRange("A10:A13").values = [
  ["Planificada"], ["Confirmada"], ["Modificada"], ["Cancelada"]
];
config.getRange("A10:A13").format.borders = {
  insideHorizontal: { style: "thin", color: border }
};
config.getRange("A10").format.fill = "#F3F4F6";
config.getRange("A11").format.fill = paleGreen;
config.getRange("A12").format.fill = "#FFF4D6";
config.getRange("A13").format.fill = "#FDECEC";
config.getRange("A:A").format.columnWidthPx = 190;
config.getRange("B:B").format.columnWidthPx = 150;
config.getRange("C:C").format.columnWidthPx = 80;
config.freezePanes.freezeRows(3);

// Add tables after content so filters are available without styling unused cells.
agenda.tables.add("A3:N203", true, "AgendaCampamento");
bloques.tables.add("A3:D14", true, "BloquesJornada");

const inspectAgenda = await workbook.inspect({
  kind: "table",
  range: "AGENDA!A1:N8",
  include: "values,formulas",
  tableMaxRows: 8,
  tableMaxCols: 14,
  maxChars: 6000,
});
console.log(inspectAgenda.ndjson);

const errorScan = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "final formula error scan",
});
console.log(errorScan.ndjson);

for (const [sheetName, range] of [
  ["AGENDA", "A1:N10"],
  ["BLOQUES", "A1:D14"],
  ["CONFIGURACIÓN", "A1:C13"],
]) {
  const preview = await workbook.render({ sheetName, range, scale: 1.5, format: "png" });
  const safeName = sheetName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  await fs.writeFile(path.join(outputDir, `${safeName}.png`), new Uint8Array(await preview.arrayBuffer()));
}

const output = await SpreadsheetFile.exportXlsx(workbook);
const workbookPath = path.join(outputDir, "Agenda_Campamento_Scout.xlsx");
await output.save(workbookPath);
console.log(workbookPath);
