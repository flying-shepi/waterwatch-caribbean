(function (root, factory) {
  var api = factory();
  if (root) {
    root.WaterWatchData = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var REPORT_FIELDS = 'id type area location severity households description reporterName status confirmations createdAt updatedAt';

  var LIST_QUERY =
    'query ListWaterReports($limit: Int, $nextToken: String) {' +
    ' listWaterReports(limit: $limit, nextToken: $nextToken) {' +
    ' items { ' + REPORT_FIELDS + ' }' +
    ' nextToken' +
    ' }' +
    '}';

  var CREATE_MUTATION =
    'mutation CreateWaterReport($input: CreateWaterReportInput!) {' +
    ' createWaterReport(input: $input) {' +
    ' ' + REPORT_FIELDS +
    ' }' +
    '}';

  var UPDATE_MUTATION =
    'mutation UpdateWaterReport($input: UpdateWaterReportInput!) {' +
    ' updateWaterReport(input: $input) {' +
    ' ' + REPORT_FIELDS +
    ' }' +
    '}';

  function parseOutputs(json) {
    if (!json || typeof json !== 'object') {
      return null;
    }

    var data = json.data && typeof json.data === 'object' ? json.data : null;
    var url = (data && data.url) || json.url;
    var apiKey =
      (data && (data.api_key || data.apiKey)) ||
      json.apiKey ||
      json.api_key;

    if (typeof url !== 'string' || !url.startsWith('https://')) {
      return null;
    }
    if (typeof apiKey !== 'string' || apiKey.length === 0) {
      return null;
    }

    return { url: url, apiKey: apiKey };
  }

  function mapReport(item) {
    if (!item || typeof item !== 'object') {
      return item;
    }
    var mapped = Object.assign({}, item);
    mapped.name = item.reporterName || 'Community member';
    return mapped;
  }

  function cleanInput(input, forCreate) {
    var clean = {};
    if (input && typeof input === 'object') {
      Object.keys(input).forEach(function (key) {
        if (input[key] !== undefined) {
          clean[key] = input[key];
        }
      });
    }

    if (Object.prototype.hasOwnProperty.call(clean, 'name')) {
      clean.reporterName = clean.name;
      delete clean.name;
    }

    if (forCreate) {
      delete clean.id;
      delete clean.createdAt;
      delete clean.updatedAt;
    }

    return clean;
  }

  function createClient(options) {
    var opts = options || {};
    var url = opts.url;
    var apiKey = opts.apiKey;
    var fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);

    if (typeof url !== 'string' || !url.startsWith('https://')) {
      throw new Error('A valid https GraphQL URL is required');
    }
    if (typeof apiKey !== 'string' || apiKey.length === 0) {
      throw new Error('An API key is required');
    }
    if (typeof fetchImpl !== 'function') {
      throw new Error('A fetch implementation is required');
    }

    async function graphql(query, variables) {
      var response = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey
        },
        body: JSON.stringify({ query: query, variables: variables })
      });

      if (!response || !response.ok) {
        var status =
          response && typeof response.status === 'number'
            ? response.status
            : 'unknown';
        throw new Error('GraphQL request failed with HTTP ' + status);
      }

      var payload = await response.json();

      if (payload && Array.isArray(payload.errors) && payload.errors.length > 0) {
        var first = payload.errors[0];
        throw new Error(
          first && first.message ? first.message : 'GraphQL request failed'
        );
      }

      if (!payload || !payload.data) {
        throw new Error('GraphQL response did not contain data');
      }

      return payload.data;
    }

    async function listReports(limit) {
      var totalLimit =
        typeof limit === 'number' && limit >= 0 ? Math.floor(limit) : 100;

      if (totalLimit === 0) {
        return [];
      }

      var results = [];
      var nextToken = null;

      while (results.length < totalLimit) {
        var remaining = totalLimit - results.length;
        var pageSize = Math.min(100, remaining);
        var data = await graphql(LIST_QUERY, {
          limit: pageSize,
          nextToken: nextToken
        });

        var page = data.listWaterReports || {};
        var items = Array.isArray(page.items) ? page.items : [];

        for (var i = 0; i < items.length; i++) {
          if (results.length >= totalLimit) {
            break;
          }
          results.push(mapReport(items[i]));
        }

        nextToken = page.nextToken || null;
        if (!nextToken || items.length === 0) {
          break;
        }
      }

      return results;
    }

    async function createReport(input) {
      var clean = cleanInput(input, true);
      var data = await graphql(CREATE_MUTATION, { input: clean });
      return mapReport(data.createWaterReport);
    }

    async function updateReport(id, patch) {
      var clean = cleanInput(patch, false);
      delete clean.id;
      var input = Object.assign({}, clean, { id: id });
      var data = await graphql(UPDATE_MUTATION, { input: input });
      return mapReport(data.updateWaterReport);
    }

    return {
      listReports: listReports,
      createReport: createReport,
      updateReport: updateReport
    };
  }

  async function loadOutputs(fetchImpl, path) {
    var target =
      typeof path === 'string' && path.length > 0
        ? path
        : 'amplify_outputs.json';

    if (typeof fetchImpl !== 'function') {
      throw new Error('A fetch implementation is required');
    }

    var response = await fetchImpl(target);
    if (!response || !response.ok) {
      return null;
    }

    var json = await response.json();
    return parseOutputs(json);
  }

  return {
    parseOutputs: parseOutputs,
    createClient: createClient,
    loadOutputs: loadOutputs
  };
});
