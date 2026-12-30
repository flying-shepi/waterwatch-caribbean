import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/**
 * DEMO-ONLY WARNING: This API relies on a public API key and permits
 * unauthenticated `update` operations. That is acceptable solely for a demo;
 * in production, protect writes with Cognito auth or a Lambda validator to
 * prevent abuse.
 */
const schema = a.schema({
  WaterReport: a
    .model({
      type: a.string().required(),
      area: a.string().required(),
      location: a.string().required(),
      severity: a.integer().required(),
      households: a.integer().required(),
      description: a.string().required(),
      reporterName: a.string(),
      status: a.string().required().default('reported'),
      confirmations: a.integer().required().default(0),
    })
    // No secondaryIndexes (GSI) by design: GSIs add extra DynamoDB storage and
    // write costs, so reports are sorted client-side to stay within the free
    // tier. Do not re-add indexes unless the cost is acceptable.
    .authorization((allow) => [
      allow.publicApiKey().to(['read', 'create', 'update']),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: {
      expiresInDays: 365,
    },
  },
});
