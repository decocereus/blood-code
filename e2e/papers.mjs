// Two small Office files for the suite `office`: a workbook with a link to its second sheet, and a letter with a link to its last page.
// For the suite `panelFiles`, a book that is read aloud (by four seconds of silence), and what the texts of its project say.
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', OPEN = 'http://schemas.openxmlformats.org/', REL = OPEN + 'officeDocument/2006/relationships', SHEET = OPEN + 'spreadsheetml/2006/main', WORD = OPEN + 'wordprocessingml/2006/main'
const types = parts => `${X}<Types xmlns="${OPEN}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${parts.map(([name, type]) => `<Override PartName="/${name}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/>`).join('')}</Types>`
const rels = list => `${X}<Relationships xmlns="${OPEN}package/2006/relationships">${list.map(([type, to], i) => `<Relationship Id="r${i + 1}" Type="${REL}/${type}" Target="${to}"/>`).join('')}</Relationships>`
// A ZIP file whose entries are not packed.
const zip = files => {
  const parts = [], list = []; let at = 0
  for (const [name, text] of files) {
    const path = Buffer.from(name), data = Buffer.from(text), head = Buffer.alloc(26); head.writeUInt16LE(20, 0); head.writeUInt32LE(Bun.hash.crc32(data), 10); head.writeUInt32LE(data.length, 14); head.writeUInt32LE(data.length, 18); head.writeUInt16LE(path.length, 22)
    const tail = Buffer.alloc(14); tail.writeUInt32LE(at, 10); parts.push(Buffer.from('PK\x03\x04'), head, path, data); list.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), head, tail, path); at += 30 + path.length + data.length
  }
  const all = Buffer.concat(list), end = Buffer.alloc(18); end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(all.length, 8); end.writeUInt32LE(at, 12); return Buffer.concat([...parts, all, Buffer.from('PK\x05\x06'), end])
}
const cell = (at, text) => `<c r="${at}" t="inlineStr"><is><t>${text}</t></is></c>`, sheet = (rows, more = '') => `${X}<worksheet xmlns="${SHEET}" xmlns:r="${REL}"><sheetData>${rows}</sheetData>${more}</worksheet>`
const say = text => `<w:p><w:r><w:t>${text}</w:t></w:r></w:p>`, turn = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
const page = body => `${X}<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>The Tide</title><link rel="stylesheet" href="book.css"/></head><body>${body}</body></html>`
// Silence of so many seconds, as a WAV file.
const quiet = seconds => { const n = 8000 * seconds, b = Buffer.alloc(44 + n, 128); b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40); return b }
export const PAPERS = {
  'boat.xlsx': () => zip([
    ['[Content_Types].xml', types([['xl/workbook.xml', 'spreadsheetml.sheet.main'], ['xl/worksheets/sheet1.xml', 'spreadsheetml.worksheet'], ['xl/worksheets/sheet2.xml', 'spreadsheetml.worksheet']])], ['_rels/.rels', rels([['officeDocument', 'xl/workbook.xml']])], ['xl/_rels/workbook.xml.rels', rels([['worksheet', 'worksheets/sheet1.xml'], ['worksheet', 'worksheets/sheet2.xml']])],
    ['xl/workbook.xml', `${X}<workbook xmlns="${SHEET}" xmlns:r="${REL}"><sheets><sheet name="Costs" sheetId="1" r:id="r1"/><sheet name="Notes" sheetId="2" r:id="r2"/></sheets></workbook>`],
    ['xl/worksheets/sheet1.xml', sheet(`<row r="1">${cell('A1', 'Sail')}<c r="B1"><v>12</v></c></row><row r="2">${cell('A2', 'Rope')}<c r="B2"><v>7</v></c></row><row r="3">${cell('A3', 'See')}</row>`, '<hyperlinks><hyperlink ref="A3" location="Notes!B2"/></hyperlinks>')], ['xl/worksheets/sheet2.xml', sheet(`<row r="2">${cell('B2', 'Here')}</row>`)],
  ]),
  'letter.docx': () => zip([
    ['[Content_Types].xml', types([['word/document.xml', 'wordprocessingml.document.main']])], ['_rels/.rels', rels([['officeDocument', 'word/document.xml']])],
    ['word/document.xml', `${X}<w:document xmlns:w="${WORD}"><w:body>${say('Dear reader')}<w:p><w:hyperlink w:anchor="end"><w:r><w:t>To the end</w:t></w:r></w:hyperlink></w:p>${turn}${say('The middle')}${turn}<w:p><w:bookmarkStart w:id="1" w:name="end"/><w:r><w:t>The end</w:t></w:r><w:bookmarkEnd w:id="1"/></w:p></w:body></w:document>`],
  ]),
  'tide.epub': () => zip([
    ['mimetype', 'application/epub+zip'], ['META-INF/container.xml', `${X}<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`],
    ['book.opf', `${X}<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">tide</dc:identifier><dc:title>The Tide</dc:title><dc:language>en</dc:language><meta property="media:active-class">said-now</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="book.css" media-type="text/css"/><item id="one" href="one.xhtml" media-type="application/xhtml+xml" media-overlay="say"/><item id="two" href="two.xhtml" media-type="application/xhtml+xml"/><item id="say" href="one.smil" media-type="application/smil+xml"/><item id="wav" href="one.wav" media-type="audio/wav"/></manifest><spine><itemref idref="one"/><itemref idref="two"/></spine></package>`],
    ['nav.xhtml', page('<nav epub:type="toc"><ol><li><a href="one.xhtml">Low water</a></li><li><a href="two.xhtml">High water</a></li></ol></nav>')], ['book.css', 'h1 { color: rgb(1, 2, 3) }'],
    ['one.xhtml', page('<h1 id="a">Low water</h1><p id="b">The boat leans on the sand.</p>')], ['two.xhtml', page('<h1>High water</h1><p>The boat floats.</p>')],
    ['one.smil', `${X}<smil xmlns="http://www.w3.org/ns/SMIL" version="3.0"><body>${['a', 'b'].map((id, i) => `<par id="p${i}"><text src="one.xhtml#${id}"/><audio src="one.wav" clipBegin="${i * 2}s" clipEnd="${i * 2 + 2}s"/></par>`).join('')}</body></smil>`], ['one.wav', quiet(4)],
  ]),
}
export const TEXTS = {
  'tide notes.md': '# Tide\n\nThe boat leans.\n\n<details><summary>More</summary>\n\nA second boat.\n\n</details>\n\nThe last boat.\n', 'ropes.csv': 'name,metres\nsheet,12\nhalyard,20\n', 'plain.txt': 'One line.\n',
}
