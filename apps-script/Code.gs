const SPREADSHEET_ID = '162qTAZNokW0yE6it2O-BMOLM2ChH7XG4LEQX6CmYBjI';

function doGet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const agendaSheet = spreadsheet.getSheetByName('AGENDA');
  const blocksSheet = spreadsheet.getSheetByName('BLOQUES');
  const responsesSheet = spreadsheet.getSheetByName('Respuestas de formulario 1');

  if (!agendaSheet || !blocksSheet) {
    return jsonResponse({ error: 'No se han encontrado las hojas AGENDA o BLOQUES.' });
  }

  const agendaValues = agendaSheet
    .getRange(4, 1, Math.max(agendaSheet.getLastRow() - 3, 1), 14)
    .getDisplayValues();
  const blockValues = blocksSheet
    .getRange(4, 1, Math.max(blocksSheet.getLastRow() - 3, 1), 4)
    .getDisplayValues();
  const responseValues = responsesSheet
    ? responsesSheet
        .getRange(2, 1, Math.max(responsesSheet.getLastRow() - 1, 1), 12)
        .getDisplayValues()
    : [];

  const units = ['Manada', 'Sección Scout', 'Escultas', 'Rovers'];
  const agendaActivities = agendaValues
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

  const formActivities = responseValues
    .filter((row) => row[1] && row[4])
    .map((row) => {
      const selectedUnits = row[5]
        .split(',')
        .map((unit) => unit.trim())
        .filter(Boolean);

      return {
        date: row[1],
        startBlock: row[2],
        endBlock: row[3] || row[2],
        title: row[4],
        units: units.filter((unit) => selectedUnits.includes(unit)),
        description: row[6],
        place: row[7],
        status: row[11] || 'Planificada',
      };
    });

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
    activities: uniqueActivities([...agendaActivities, ...formActivities]),
  });
}

function uniqueActivities(activities) {
  const seen = new Set();

  return activities.filter((activity) => {
    const key = [
      activity.date,
      activity.startBlock,
      activity.endBlock,
      activity.title,
      activity.units.join('|'),
    ]
      .join('::')
      .toLocaleLowerCase();

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
