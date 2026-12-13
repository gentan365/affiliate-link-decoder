export interface DecodeResult {
  input: string;
  valid: boolean;
  host: string;
  path: string;
  network: string;
  networkId: string | null;
  category: string;
  matchedBy: string | null;
  utm: Record<string, string>;
  queryParams: Record<string, string>;
  deepDiagnosticsUrl: string;
  note: string;
}

export interface NetworkSignature {
  id: string;
  name: string;
  category: string;
  public_params: string[];
  public_path_prefix?: string;
  public_context_note?: string;
  waytoaff_profile: string;
}

export function decodeAffiliateUrl(rawUrl: string): DecodeResult;
export function decodeBatch(urls: string[]): DecodeResult[];
export function listSupportedNetworks(): NetworkSignature[];
