const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sdk = require('postman-collection');

const collectionPath = path.resolve(__dirname, '..', 'postman', 'Lab10-Ecommerce.postman_collection.json');
const officialSchema = 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json';

const defaults = [
  ['baseUrl', 'http://localhost:3002/api'],
  ['customerEmail', 'test.customer@example.com'],
  ['customerPassword', 'customer123'],
  ['adminEmail', 'admin@frostline.local'],
  ['adminPassword', 'adminadmin'],
  ['productId', '1'],
  ['orderId', ''],
  ['adminToken', ''],
  ['customerToken', ''],
  ['customerId', ''],
];

function readJson(filePath) {
  // A BOM written by some Windows editors makes JSON.parse fail, so strip it first.
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Collection JSON is invalid: ${error.message}`);
  }
}

function collectRequests(items, trail = [], found = []) {
  for (const item of items) {
    if (Array.isArray(item.item)) collectRequests(item.item, [...trail, item.name], found);
    else if (item.request) found.push([...trail, item.name].join(' / '));
    else throw new Error(`Item "${item.name}" has neither a request nor sub-items.`);
  }
  return found;
}

// Postman's own export shape for a URL: raw plus the parsed host/path parts.
function toUrlObject(url) {
  const raw = typeof url === 'string' ? url : url.raw;
  if (typeof raw !== 'string' || !raw) throw new Error('A request has no URL.');
  const parsed = new sdk.Url(raw).toJSON();
  const result = { raw };
  if (parsed.protocol) result.protocol = parsed.protocol;
  if (parsed.host) result.host = parsed.host;
  if (parsed.port) result.port = parsed.port;
  if (parsed.path && parsed.path.length) result.path = parsed.path;
  if (parsed.query && parsed.query.length) result.query = parsed.query;
  return result;
}

function normalizeEvents(events) {
  if (!Array.isArray(events) || events.length === 0) return undefined;
  return events.map((event) => ({
    listen: event.listen,
    script: {
      type: (event.script && event.script.type) || 'text/javascript',
      exec: Array.isArray(event.script && event.script.exec)
        ? event.script.exec
        : String((event.script && event.script.exec) || '').split('\n'),
    },
  }));
}

function normalizeRequest(request) {
  const headers = (request.header || []).map((header) => ({
    key: header.key,
    value: header.value,
    type: 'text',
  }));
  const normalized = { method: request.method, header: headers };

  if (request.body) {
    const body = { ...request.body };
    const contentType = headers.find((header) => String(header.key).toLowerCase() === 'content-type');
    if (body.mode === 'raw' && contentType && /json/i.test(contentType.value)) {
      body.options = { raw: { language: 'json' } };
    }
    normalized.body = body;
  }
  if (request.description) normalized.description = request.description;
  normalized.url = toUrlObject(request.url);
  return normalized;
}

function normalizeItem(item) {
  const result = { name: item.name };
  if (item.description) result.description = item.description;
  const events = normalizeEvents(item.event);
  if (events) result.event = events;
  if (Array.isArray(item.item)) {
    result.item = item.item.map(normalizeItem);
  } else {
    result.request = normalizeRequest(item.request);
    result.response = [];
  }
  return result;
}

const json = readJson(collectionPath);
if (!json.info || !json.info.name || !Array.isArray(json.item)) {
  throw new Error('Collection must contain info.name and an item array.');
}

const beforeRequests = collectRequests(json.item);
const beforeVariables = (json.variable || []).map((variable) => variable.key);

const variables = new Map((json.variable || []).map((variable) => [variable.key, variable]));
for (const [key, value] of defaults) {
  if (!variables.has(key)) variables.set(key, { key, value });
}

// v2.1 keeps the schema URL inside info; a top-level "schema" key is not part of the format.
const info = {
  _postman_id: json.info._postman_id || crypto.randomUUID(),
  name: json.info.name,
};
if (typeof json.info.description === 'string') info.description = json.info.description;
info.schema = officialSchema;

const normalized = {
  info,
  item: json.item.map(normalizeItem),
  variable: [...variables.values()].map(({ key, value, type }) => ({ key, value, type: type || 'string' })),
};

// Verify BEFORE writing: nothing may be lost or added.
const afterRequests = collectRequests(normalized.item);
if (afterRequests.join('|') !== beforeRequests.join('|')) {
  throw new Error('Normalization changed the list of requests; file left untouched.');
}
const afterVariables = normalized.variable.map((variable) => variable.key);
for (const key of beforeVariables) {
  if (!afterVariables.includes(key)) throw new Error(`Variable "${key}" was lost; file left untouched.`);
}

const text = `${JSON.stringify(normalized, null, 2)}\n`;
const check = new sdk.Collection(JSON.parse(text));
let sdkCount = 0;
check.forEachItem((item) => {
  sdkCount += 1;
  if (!item.request) throw new Error(`Item "${item.name}" does not contain a valid request.`);
});
if (sdkCount !== beforeRequests.length) throw new Error('Postman SDK request count differs; file left untouched.');

fs.writeFileSync(collectionPath, text, 'utf8');
console.log(
  `Valid Postman v2.1 collection: ${sdkCount} requests in ${normalized.item.length} folders, ` +
    `${normalized.variable.length} variables.`,
);
