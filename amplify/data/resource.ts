import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  CarListing: a
    .model({
      title: a.string().required(),
      make: a.string().required(),
      model: a.string().required(),
      year: a.integer().required(),
      price: a.float().required(),
      condition: a.enum(['New', 'ForeignUsed', 'LocalUsed']),
      mileage: a.integer(),
      transmission: a.enum(['Automatic', 'Manual']),
      fuelType: a.enum(['Petrol', 'Diesel', 'Hybrid', 'Electric']),
      location: a.string().required(),
      description: a.string(),
      sellerPhone: a.string().required(),
      imageKeys: a.string().array(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(['read']),
      allow.owner(),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: { expiresInDays: 365 },
  },
});
