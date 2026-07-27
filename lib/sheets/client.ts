import { google } from 'googleapis'

function getAuthClient() {
  return new google.auth.JWT({
    email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    key: (process.env.GOOGLE_SHEETS_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
}

export async function getSheetValues(range: string): Promise<string[][]> {
  const sheets = google.sheets({ version: 'v4', auth: getAuthClient() })
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range,
  })
  return response.data.values ?? []
}

export async function appendSheetRows(range: string, rows: (string | number)[][]): Promise<void> {
  const sheets = google.sheets({ version: 'v4', auth: getAuthClient() })
  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: rows },
  })
}

export async function appendSheetRow(range: string, row: (string | number)[]): Promise<void> {
  return appendSheetRows(range, [row])
}
