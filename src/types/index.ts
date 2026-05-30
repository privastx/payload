export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

export type AuthType = "none" | "basic" | "bearer" | "api-key";

export type BodyType = "json" | "text" | "xml" | "form-urlencoded";

export interface Variable {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface Environment {
  id: string;
  name: string;
  variables: Variable[];
}

export interface Header {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface QueryParam {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface AuthConfig {
  type: AuthType;
  token?: string;
  username?: string;
  password?: string;
  keyName?: string;
  keyValue?: string;
}

export interface RequestBody {
  type: BodyType;
  raw: string;
}

export interface Request {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  headers: Header[];
  auth: AuthConfig;
  body: RequestBody;
  queryParams: QueryParam[];
}

export interface Folder {
  id: string;
  name: string;
  requests: Request[];
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  folders: Folder[];
}

export interface DataFile {
  version: string;
  exportedAt: string;
  environments: Environment[];
  activeEnvironmentId: string;
  collections: Collection[];
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: string;
  duration: number;
  size: number;
  error?: string;
}

export interface CodeSnippet {
  language: string;
  label: string;
  code: string;
}

export interface Tab {
  id: string;
  label: string;
  method: HttpMethod;
  url: string;
  queryParams: QueryParam[];
  headers: Header[];
  auth: AuthConfig;
  body: RequestBody;
  response: ApiResponse | null;
  isLoading: boolean;
  savedRequestId: string | null;
}
