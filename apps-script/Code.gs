const SPREADSHEET_ID = '162qTAZNokW0yE6it2O-BMOLM2ChH7XG4LEQX6CmYBjI';

function doGet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const agendaSheet = spreadsheet.getSheetByName('AGENDA');
  const blocksSheet = spreadsheet.getSheetByName('BLOQUES');

  if (!agendaSheet || !blocksSheet) {
    return jsonResponse({ error: 'No se han encontrado las hojas AGENDA o BLOQUES.' });
  }

  const agendaValues = agendaSheet
    .getRange(4, 1, Math.max(agendaSheet.getLastRow() - 3, 1), 14)
    .getDisplayValues();
  const blockValues = blocksSheet
    .getRange(4, 1, Math.max(blocksSheet.getLastRow() - 3, 1), 4)
    .getDisplayValues();

  const units = ['Manada', 'Sección Scout', 'Escultas', 'Rovers'];
  const activities = agendaValues
    .filter((row) => row[0] && row[3])
    .map((row) => ({
      date: row[0],
      startBlock: row[1],
      endBlock: row[2],
      title: row[3],
      units: units.filter((_, index) => row[index + 4] === 'Sí'),
      description: row[8],
      place: row[9],
      status: row[13] || 'Planificada',
    }));

  const blocks = blockValues
    .filter((row) => row[0] && row[1])
    .map((row) => ({
      order: Number(row[0]),
      name: row[1],
      startTime: row[2],
      endTime: row[3],
    }));

  return jsonResponse({
    updatedAt: new Date().toISOString(),
    blocks,
    activities,
  });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
