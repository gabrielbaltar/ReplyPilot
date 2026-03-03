import { supabase } from "./supabase";

type GoogleAccount = {
  name: string;
  accountName?: string;
};

type GoogleLocationResponse = {
  name: string;
  title?: string;
  storefrontAddress?: {
    addressLines?: string[];
    locality?: string;
    administrativeArea?: string;
    postalCode?: string;
    regionCode?: string;
  };
  metadata?: {
    placeId?: string;
  };
};

export type GoogleBusinessLocation = {
  accountName: string;
  resourceName: string;
  externalId: string;
  title: string;
  address: string;
};

function formatStorefrontAddress(location: GoogleLocationResponse) {
  const address = location.storefrontAddress;
  if (!address) return "";

  const parts = [
    ...(address.addressLines || []),
    address.locality,
    address.administrativeArea,
    address.postalCode,
    address.regionCode,
  ].filter(Boolean);

  return parts.join(", ");
}

async function getGoogleProviderAccessToken() {
  if (!supabase) {
    throw new Error("Supabase nao configurado.");
  }

  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(error.message);
  }

  const providerToken = data.session?.provider_token;

  if (!providerToken) {
    throw new Error(
      "A sessao atual nao possui permissao Google Business. Entre com Google e aprove o acesso ao Google Business Profile."
    );
  }

  return providerToken;
}

async function googleApiFetch<T>(url: string, accessToken: string) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    let message = `Google API error ${response.status}`;
    try {
      const payload = await response.json();
      const apiMessage = payload?.error?.message;
      if (apiMessage) message = apiMessage;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function listGoogleBusinessLocations() {
  const accessToken = await getGoogleProviderAccessToken();

  const accountsResponse = await googleApiFetch<{ accounts?: GoogleAccount[] }>(
    "https://mybusinessaccountmanagement.googleapis.com/v1/accounts",
    accessToken
  );

  const accounts = accountsResponse.accounts || [];
  if (!accounts.length) {
    return [] as GoogleBusinessLocation[];
  }

  const allLocations = await Promise.all(
    accounts.map(async (account) => {
      const params = new URLSearchParams({
        readMask: "name,title,storefrontAddress,metadata",
        pageSize: "100",
      });

      const response = await googleApiFetch<{ locations?: GoogleLocationResponse[] }>(
        `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?${params.toString()}`,
        accessToken
      );

      return (response.locations || []).map((location) => {
        const resourceName = location.name;

        return {
          accountName: account.accountName || account.name,
          resourceName,
          // `externalId` is the canonical Google location resource name.
          // We keep the field name for compatibility with the current app state shape.
          externalId: resourceName,
          title: location.title || "Local sem nome",
          address: formatStorefrontAddress(location),
        };
      });
    })
  );

  return allLocations
    .flat()
    .filter((location, index, list) => list.findIndex((item) => item.externalId === location.externalId) === index);
}
