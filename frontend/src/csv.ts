export type Dataset = {
  name: string
  columns: string[]
  rows: string[][]
}

export function parseCsv(name: string, source: string): Dataset {
  const input = source.replace(/^\uFEFF/, '')
  const header = input.match(/^(?:"(?:[^"]|"")*"|[^"\r\n])*/)?.[0] ?? ''
  const separators = header.replace(/"(?:[^"]|"")*"/g, '')
  const delimiter = (separators.match(/;/g)?.length ?? 0) > (separators.match(/,/g)?.length ?? 0) ? ';' : ','
  const records: string[][] = []
  let record: string[] = []
  let field = ''
  let quoted = false
  let closed = false

  function finishField() {
    record.push(field)
    field = ''
    closed = false
  }

  function finishRecord() {
    const explicitField = closed
    finishField()
    if (explicitField || record.length > 1 || record[0].trim() !== '') records.push(record)
    record = []
  }

  for (let index = 0; index < input.length; index++) {
    const character = input[index]
    if (quoted) {
      if (character === '"' && input[index + 1] === '"') {
        field += '"'
        index++
      } else if (character === '"') {
        quoted = false
        closed = true
      } else {
        field += character
      }
    } else if (character === delimiter) {
      finishField()
    } else if (character === '\n' || character === '\r') {
      finishRecord()
      if (character === '\r' && input[index + 1] === '\n') index++
    } else if (character === '"' && field === '' && !closed) {
      quoted = true
    } else if (closed || character === '"') {
      throw new Error('Des guillemets sont mal placés dans le fichier CSV.')
    } else {
      field += character
    }
  }

  if (quoted) throw new Error('Un champ entre guillemets est incomplet.')
  finishRecord()
  const [columns, ...rows] = records
  if (!columns) throw new Error('Le fichier CSV est vide.')
  if (rows.some(row => row.length !== columns.length)) {
    throw new Error('Certaines lignes ne contiennent pas le même nombre de colonnes que l’en-tête.')
  }
  return { name, columns: columns.map((column, index) => column.trim() || `Colonne ${index + 1}`), rows }
}
