import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const dataClientPath = new globalThis.URL('../assets/data-client.js', import.meta.url);
const dataClientSource = readFileSync(dataClientPath, 'utf8');
const sandbox = { module: { exports: {} }, console };
sandbox.globalThis = sandbox;
vm.runInNewContext(dataClientSource, sandbox, { filename: 'data-client.js' });
const exported = sandbox.module && sandbox.module.exports;
const dataClient = (exported && typeof exported.createClient === 'function')
  ? exported
  : sandbox.WaterWatchData;
const _deepEqual = assert.deepEqual.bind(assert);
assert.deepEqual = (a, b, ...rest) => (a && b && typeof a === 'object' && typeof b === 'object')
  ? _deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), ...rest)
  : _deepEqual(a, b, ...rest);

const URL = 'https://example.appsync-api.us-east-1.amazonaws.com/graphql';

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return body;
    }
  };
}

test('parseOutputs accepts Amplify Gen 2 and flat output shapes', () => {
  assert.deepEqual(
    dataClient.parseOutputs({
      data: {
        url: URL,
        api_key: 'api-key-1',
        aws_region: 'us-east-1',
        default_authorization_type: 'API_KEY'
      }
    }),
    { url: URL, apiKey: 'api-key-1' }
  );

  assert.deepEqual(
    dataClient.parseOutputs({ url: URL, apiKey: 'api-key-2' }),
    { url: URL, apiKey: 'api-key-2' }
  );
});

test('parseOutputs returns null for missing or invalid values', () => {
  assert.equal(dataClient.parseOutputs(null), null);
  assert.equal(dataClient.parseOutputs({}), null);
  assert.equal(
    dataClient.parseOutputs({ url: 'http://example.com/graphql', apiKey: 'key' }),
    null
  );
  assert.equal(dataClient.parseOutputs({ url: URL }), null);
  assert.equal(
    dataClient.parseOutputs({ data: { url: URL, api_key: '' } }),
    null
  );
});

test('listReports follows nextToken and maps reporterName to name', async () => {
  const calls = [];
  const fetchImpl = async (requestUrl, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url: requestUrl, init, body });

    if (calls.length === 1) {
      return response({
        data: {
          listWaterReports: {
            items: [
              { id: '1', reporterName: 'Ana' },
              { id: '2', reporterName: '' }
            ],
            nextToken: 'page-2'
          }
        }
      });
    }

    return response({
      data: {
        listWaterReports: {
          items: [{ id: '3', reporterName: 'Luis' }],
          nextToken: null
        }
      }
    });
  };

  const client = dataClient.createClient({
    url: URL,
    apiKey: 'key-1',
    fetchImpl
  });

  const reports = await client.listReports(3);

  assert.equal(reports.length, 3);
  assert.equal(reports[0].name, 'Ana');
  assert.equal(reports[0].reporterName, 'Ana');
  assert.equal(reports[1].name, 'Community member');
  assert.equal(reports[2].name, 'Luis');
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0].body.variables, { limit: 3, nextToken: null });
  assert.deepEqual(calls[1].body.variables, { limit: 1, nextToken: 'page-2' });
  assert.equal(calls[0].init.headers['x-api-key'], 'key-1');
  assert.equal(calls[0].init.headers['content-type'], 'application/json');
  assert.match(calls[0].body.query, /listWaterReports/);
});

test('createReport strips fields and maps name to reporterName', async () => {
  let requestBody;
  const fetchImpl = async (_url, init) => {
    requestBody = JSON.parse(init.body);
    return response({
      data: {
        createWaterReport: {
          id: 'report-1',
          reporterName: 'Ana',
          status: 'OPEN'
        }
      }
    });
  };

  const client = dataClient.createClient({
    url: URL,
    apiKey: 'key-1',
    fetchImpl
  });

  const created = await client.createReport({
    id: 'should-not-send',
    name: 'Ana',
    type: 'leak',
    severity: undefined,
    description: 'Water on road',
    createdAt: 'should-not-send',
    updatedAt: 'should-not-send'
  });

  const input = requestBody.variables.input;
  assert.equal(input.id, undefined);
  assert.equal(input.name, undefined);
  assert.equal(input.createdAt, undefined);
  assert.equal(input.updatedAt, undefined);
  assert.equal(input.reporterName, 'Ana');
  assert.equal(input.type, 'leak');
  assert.equal(input.description, 'Water on road');
  assert.equal(Object.prototype.hasOwnProperty.call(input, 'severity'), false);
  assert.equal(created.name, 'Ana');
  assert.equal(created.reporterName, 'Ana');
  assert.match(requestBody.query, /createWaterReport/);
});

test('updateReport sends merged id and patch', async () => {
  let requestBody;
  const fetchImpl = async (_url, init) => {
    requestBody = JSON.parse(init.body);
    return response({
      data: {
        updateWaterReport: {
          id: 'report-1',
          status: 'RESOLVED',
          reporterName: 'Ana'
        }
      }
    });
  };

  const client = dataClient.createClient({
    url: URL,
    apiKey: 'key-1',
    fetchImpl
  });

  const updated = await client.updateReport('report-1', {
    status: 'RESOLVED',
    name: 'Ana',
    description: undefined
  });

  assert.deepEqual(requestBody.variables.input, {
    status: 'RESOLVED',
    reporterName: 'Ana',
    id: 'report-1'
  });
  assert.equal(updated.name, 'Ana');
  assert.equal(updated.reporterName, 'Ana');
  assert.match(requestBody.query, /updateWaterReport/);
});

test('throws GraphQL error messages and HTTP status errors', async () => {
  const graphqlErrorFetch = async () =>
    response({ errors: [{ message: 'Not authorized' }] });

  const client = dataClient.createClient({
    url: URL,
    apiKey: 'key-1',
    fetchImpl: graphqlErrorFetch
  });

  await assert.rejects(() => client.listReports(1), /Not authorized/);

  const httpErrorFetch = async () => response({ message: 'failed' }, 500);

  const client2 = dataClient.createClient({
    url: URL,
    apiKey: 'key-1',
    fetchImpl: httpErrorFetch
  });

  await assert.rejects(() => client2.listReports(1), /500/);
});

test('loadOutputs returns null for 404 and parses successful outputs', async () => {
  const notFound = async () => response({}, 404);
  assert.equal(await dataClient.loadOutputs(notFound), null);

  let calledPath;
  const okFetch = async (path) => {
    calledPath = path;
    return response({ data: { url: URL, api_key: 'key-9' } });
  };

  assert.deepEqual(await dataClient.loadOutputs(okFetch), {
    url: URL,
    apiKey: 'key-9'
  });
  assert.equal(calledPath, 'amplify_outputs.json');
});
