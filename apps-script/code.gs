/**
 * KinThuengMai - Training Evaluation API
 *
 * Bound to the Google Sheet "[Training] KinThuengMai - แบบประเมินหลังอบรม".
 * Paste this whole file into Code.gs, run setup() once, then deploy as a Web app.
 * The quiz Worker calls it. There is no password: anyone who has the web app URL can use it.
 * See apps-script/README.md.
 */

const TIME_ZONE = 'Asia/Bangkok';

const SESSIONS = 'Training_Sessions';
const RESPONSES = 'Responses';
const DICTIONARY = 'Question_Dictionary';
const SUMMARY = 'Summary';

// Same ids and order as RATING_SECTIONS in shared/evaluation.ts
const RATING_COLUMNS = [
	'knowledge_01',
	'knowledge_02',
	'knowledge_03',
	'speaker_01',
	'speaker_02',
	'speaker_03',
	'venue_01',
	'venue_02',
	'venue_03',
	'app_01',
	'app_02',
	'app_03',
	'app_04',
	'overall_01',
];
const TEXT_COLUMNS = ['app_issues', 'app_issue_other', 'improvement_feedback', 'feature_requests'];
const ISSUE_CODES = ['none', 'login', 'navigation', 'slow', 'photo', 'other'];

const HEADERS = {
	[SESSIONS]: [
		'training_id',
		'training_name',
		'training_date',
		'venue',
		'expected_attendees',
		'form_version',
		'status',
		'opened_at',
		'closed_at',
	],
	[RESPONSES]: ['response_id', 'training_id', 'form_version', 'submitted_at'].concat(RATING_COLUMNS, TEXT_COLUMNS),
	[DICTIONARY]: ['form_version', 'question_id', 'dimension', 'question_text', 'answer_type', 'required', 'scale_labels'],
};

/** Run once from the editor. Safe to run again: existing answers are kept. */
function setup() {
	const book = SpreadsheetApp.getActiveSpreadsheet();
	Object.keys(HEADERS).forEach(function (name) {
		const sheet = book.getSheetByName(name) || book.insertSheet(name);
		sheet.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]).setFontWeight('bold');
		sheet.setFrozenRows(1);
	});
	buildSummary(book);
}

function doPost(e) {
	try {
		const request = JSON.parse(e.postData.contents);
		const actions = {
			listSessions: listSessions,
			getSession: getSession,
			createSession: createSession,
			setStatus: setStatus,
			submit: submit,
			listResponses: listResponses,
		};
		if (!Object.prototype.hasOwnProperty.call(actions, request.action)) return reply(fail('bad_request'));
		return reply(actions[request.action](request.payload || {}));
	} catch (error) {
		console.error(error);
		return reply(fail('error'));
	}
}

function reply(body) {
	return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

function ok(data) {
	return { ok: true, data: data };
}

function fail(code) {
	return { ok: false, code: code };
}

function sheetNamed(name) {
	const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
	if (!sheet) throw new Error('Missing tab ' + name + ', run setup() first');
	return sheet;
}

/** Rows below the header, each as an object keyed by column name. */
function readRows(name) {
	const values = sheetNamed(name).getDataRange().getValues();
	const headers = values.shift();
	return values.map(function (row) {
		const record = {};
		headers.forEach(function (header, index) {
			record[header] = row[index];
		});
		return record;
	});
}

/** Text from users is stored as plain text, never evaluated as a formula or turned into a date. */
function asText(value) {
	const text = String(value === undefined || value === null ? '' : value);
	return text === '' ? '' : "'" + text;
}

function dateText(value) {
	if (value instanceof Date) return Utilities.formatDate(value, TIME_ZONE, 'yyyy-MM-dd');
	return String(value);
}

function nowText() {
	return Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function toSession(record) {
	return {
		trainingId: String(record.training_id),
		name: String(record.training_name),
		date: dateText(record.training_date),
		venue: String(record.venue),
		expectedAttendees: record.expected_attendees === '' ? null : Number(record.expected_attendees),
		status: String(record.status),
	};
}

function findSession(trainingId) {
	const rows = readRows(SESSIONS);
	for (let index = 0; index < rows.length; index++) {
		if (rows[index].training_id === trainingId) return { record: rows[index], row: index + 2 };
	}
	return null;
}

function withLock(work) {
	const lock = LockService.getScriptLock();
	if (!lock.tryLock(25000)) return fail('busy');
	try {
		const result = work();
		SpreadsheetApp.flush();
		return result;
	} finally {
		lock.releaseLock();
	}
}

function listSessions() {
	const counts = {};
	readRows(RESPONSES).forEach(function (row) {
		counts[row.training_id] = (counts[row.training_id] || 0) + 1;
	});
	return ok(
		readRows(SESSIONS)
			.map(function (record) {
				const session = toSession(record);
				session.responses = counts[session.trainingId] || 0;
				return session;
			})
			.reverse(),
	);
}

function getSession(payload) {
	const found = findSession(payload.trainingId);
	return found ? ok(toSession(found.record)) : fail('not_found');
}

function createSession(payload) {
	return withLock(function () {
		const day = String(payload.date).replace(/-/g, '');
		const prefix = 'TRN-' + day + '-';
		const last = readRows(SESSIONS).reduce(function (highest, record) {
			const id = String(record.training_id);
			return id.indexOf(prefix) === 0 ? Math.max(highest, Number(id.slice(prefix.length))) : highest;
		}, 0);
		const trainingId = prefix + String(last + 1).padStart(2, '0');
		const expected = payload.expectedAttendees || '';
		sheetNamed(SESSIONS).appendRow([
			trainingId,
			asText(payload.name),
			asText(payload.date),
			asText(payload.venue),
			expected,
			payload.formVersion,
			'draft',
			'',
			'',
		]);
		saveDictionary(payload.formVersion, payload.questions || []);
		return ok({
			trainingId: trainingId,
			name: String(payload.name),
			date: String(payload.date),
			venue: String(payload.venue || ''),
			expectedAttendees: expected === '' ? null : Number(expected),
			status: 'draft',
		});
	});
}

/** Keep the wording of each form version, so old scores stay readable after questions change. */
function saveDictionary(formVersion, questions) {
	const known = readRows(DICTIONARY).some(function (record) {
		return record.form_version === formVersion;
	});
	if (known) return;
	const sheet = sheetNamed(DICTIONARY);
	questions.forEach(function (question) {
		sheet.appendRow([
			formVersion,
			question.questionId,
			asText(question.dimension),
			asText(question.text),
			asText(question.answerType),
			question.required,
			asText(question.scaleLabels),
		]);
	});
}

function setStatus(payload) {
	if (['draft', 'open', 'closed'].indexOf(payload.status) === -1) return fail('bad_request');
	return withLock(function () {
		const found = findSession(payload.trainingId);
		if (!found) return fail('not_found');
		const sheet = sheetNamed(SESSIONS);
		const column = function (name) {
			return HEADERS[SESSIONS].indexOf(name) + 1;
		};
		sheet.getRange(found.row, column('status')).setValue(payload.status);
		if (payload.status === 'open') {
			sheet.getRange(found.row, column('opened_at')).setValue(asText(nowText()));
			sheet.getRange(found.row, column('closed_at')).setValue('');
		}
		if (payload.status === 'closed') sheet.getRange(found.row, column('closed_at')).setValue(asText(nowText()));
		found.record.status = payload.status;
		return ok(toSession(found.record));
	});
}

function submit(payload) {
	const answers = payload.answers || {};
	const validRating = function (value) {
		return value === 'N/A' || (Number.isInteger(value) && value >= 1 && value <= 5);
	};
	const valid =
		payload.responseId &&
		RATING_COLUMNS.every(function (column) {
			return validRating(answers[column]);
		});
	if (!valid) return fail('bad_request');

	return withLock(function () {
		const sheet = sheetNamed(RESPONSES);
		const stored = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
		// A retry of an answer that was already saved is confirmed, not written twice
		const duplicate = stored.some(function (row) {
			return row[0] === payload.responseId;
		});
		if (duplicate) return ok({ responseId: payload.responseId, duplicate: true });

		const found = findSession(payload.trainingId);
		if (!found) return fail('not_found');
		if (found.record.status !== 'open') return fail('closed');

		sheet.appendRow(
			[payload.responseId, payload.trainingId, payload.formVersion, asText(nowText())].concat(
				RATING_COLUMNS.map(function (column) {
					return answers[column];
				}),
				TEXT_COLUMNS.map(function (column) {
					return asText(answers[column]);
				}),
			),
		);
		return ok({ responseId: payload.responseId, duplicate: false });
	});
}

function listResponses(payload) {
	const found = findSession(payload.trainingId);
	if (!found) return fail('not_found');
	const rows = readRows(RESPONSES)
		.filter(function (record) {
			return record.training_id === payload.trainingId;
		})
		.map(function (record) {
			const answers = {};
			RATING_COLUMNS.concat(TEXT_COLUMNS).forEach(function (column) {
				answers[column] = record[column];
			});
			return answers;
		});
	return ok({ session: toSession(found.record), rows: rows });
}

function columnLetter(name) {
	let number = HEADERS[RESPONSES].indexOf(name) + 1;
	let letters = '';
	while (number > 0) {
		const rest = (number - 1) % 26;
		letters = String.fromCharCode(65 + rest) + letters;
		number = Math.floor((number - 1) / 26);
	}
	return letters;
}

/** The Summary tab: pick a training round in B1, everything else is calculated from Responses. */
function buildSummary(book) {
	const sheet = book.getSheetByName(SUMMARY) || book.insertSheet(SUMMARY);
	const selected = sheet.getRange('B1').getValue();
	sheet.clear();

	const range = function (name) {
		const letter = columnLetter(name);
		return RESPONSES + '!' + letter + '2:' + letter;
	};
	const ids = range('training_id');

	sheet.getRange('A1').setValue('เลือกรอบอบรม');
	sheet
		.getRange('B1')
		.setValue(selected)
		.setBackground('#fff2cc')
		.setDataValidation(
			SpreadsheetApp.newDataValidation().requireValueInRange(book.getSheetByName(SESSIONS).getRange('A2:A'), true).build(),
		);
	sheet.getRange('A2').setValue('จำนวนคำตอบ');
	sheet.getRange('B2').setFormula('=COUNTIF(' + ids + ',$B$1)');

	sheet
		.getRange('A4:E4')
		.setValues([['question_id', 'คำถาม', 'คะแนนเฉลี่ย', 'จำนวนที่ให้คะแนน', 'N/A']])
		.setFontWeight('bold');
	RATING_COLUMNS.forEach(function (column, index) {
		const row = 5 + index;
		const values = range(column);
		sheet.getRange(row, 1).setValue(column);
		sheet
			.getRange(row, 2, 1, 4)
			.setFormulas([
				[
					'=IFERROR(INDEX(' + DICTIONARY + '!D:D,MATCH(A' + row + ',' + DICTIONARY + '!B:B,0)),"")',
					'=IFERROR(ROUND(AVERAGEIFS(' + values + ',' + ids + ',$B$1),2),"-")',
					'=COUNTIFS(' + ids + ',$B$1,' + values + ',">=1")',
					'=COUNTIFS(' + ids + ',$B$1,' + values + ',"N/A")',
				],
			]);
	});

	const issueTop = 6 + RATING_COLUMNS.length;
	sheet
		.getRange(issueTop, 1, 1, 2)
		.setValues([['ปัญหาการใช้แอป', 'จำนวนคน']])
		.setFontWeight('bold');
	ISSUE_CODES.forEach(function (code, index) {
		const row = issueTop + 1 + index;
		sheet.getRange(row, 1).setValue(code);
		sheet.getRange(row, 2).setFormula('=COUNTIFS(' + ids + ',$B$1,' + range('app_issues') + ',"*""' + code + '""*")');
	});

	const textTop = issueTop + ISSUE_CODES.length + 2;
	const texts = ['app_issue_other', 'improvement_feedback', 'feature_requests'];
	sheet
		.getRange(textTop, 1, 1, 3)
		.setValues([['ปัญหาอื่น ๆ', 'อยากให้ปรับปรุง', 'ฟังก์ชันที่อยากได้']])
		.setFontWeight('bold');
	texts.forEach(function (column, index) {
		const values = range(column);
		sheet.getRange(textTop + 1, index + 1).setFormula('=IFERROR(FILTER(' + values + ',' + ids + '=$B$1,' + values + '<>""),"-")');
	});
	sheet.setColumnWidth(1, 180);
	sheet.setColumnWidth(2, 320);
	sheet.setColumnWidth(3, 320);
}
