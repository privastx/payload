import { resolveVariables } from "@/lib/variables";
import {
  ApiResponse,
  BodyType,
  CodeSnippet,
  Environment,
  Request,
} from "@/types";

export async function executeRequest(
  request: Request,
  environment: Environment | null,
): Promise<ApiResponse> {
  const variables = environment?.variables ?? [];
  const startTime = Date.now();

  try {
    // Build URL with query params
    let url = resolveVariables(request.url, variables);
    const enabledParams = request.queryParams.filter((p) => p.enabled);
    if (enabledParams.length > 0) {
      const params = new URLSearchParams();
      for (const param of enabledParams) {
        params.set(param.key, resolveVariables(param.value, variables));
      }
      const separator = url.includes("?") ? "&" : "?";
      url = `${url}${separator}${params.toString()}`;
    }

    // Build headers
    const headers: Record<string, string> = {};
    for (const header of request.headers) {
      if (header.enabled) {
        headers[header.key] = resolveVariables(header.value, variables);
      }
    }

    // Apply auth
    applyAuth(headers, request.auth, variables);

    // Build body
    let body: BodyInit | undefined = undefined;
    if (request.method !== "GET" && request.method !== "HEAD") {
      body = buildBody(request.body, variables);
      const bodyType = getContentType(request.body.type);
      if (!headers["Content-Type"]) {
        headers["Content-Type"] = bodyType;
      }
    }

    // Execute request
    const response = await fetch(url, {
      method: request.method,
      headers,
      body,
    });

    const duration = Date.now() - startTime;
    const responseText = await response.text();
    const size = new TextEncoder().encode(responseText).byteLength;

    // Parse response headers
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      data: responseText,
      duration,
      size,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    return {
      status: 0,
      statusText: "Error",
      headers: {},
      data: "",
      duration,
      size: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

function applyAuth(
  headers: Record<string, string>,
  auth: Request["auth"],
  variables: Environment["variables"],
): void {
  switch (auth.type) {
    case "basic":
      if (auth.username && auth.password) {
        const credentials = btoa(
          `${resolveVariables(auth.username, variables)}:${resolveVariables(auth.password, variables)}`,
        );
        headers["Authorization"] = `Basic ${credentials}`;
      }
      break;
    case "bearer":
      if (auth.token) {
        headers["Authorization"] =
          `Bearer ${resolveVariables(auth.token, variables)}`;
      }
      break;
    case "api-key":
      if (auth.keyName && auth.keyValue) {
        headers[resolveVariables(auth.keyName, variables)] = resolveVariables(
          auth.keyValue,
          variables,
        );
      }
      break;
  }
}

function buildBody(
  body: Request["body"],
  variables: Environment["variables"],
): BodyInit {
  const raw = resolveVariables(body.raw, variables);

  switch (body.type) {
    case "json":
      return raw;
    case "text":
      return raw;
    case "xml":
      return raw;
    case "form-urlencoded":
      return raw;
    default:
      return raw;
  }
}

function getContentType(bodyType: BodyType): string {
  switch (bodyType) {
    case "json":
      return "application/json";
    case "text":
      return "text/plain";
    case "xml":
      return "application/xml";
    case "form-urlencoded":
      return "application/x-www-form-urlencoded";
    default:
      return "application/json";
  }
}

export function generateCodeSnippets(
  request: Request,
  environment: Environment | null,
): CodeSnippet[] {
  const variables = environment?.variables ?? [];
  const url = resolveVariables(request.url, variables);

  return [
    generateFetchSnippet(request, url, variables),
    generateCurlSnippet(request, url, variables),
  ];
}

function generateFetchSnippet(
  request: Request,
  url: string,
  variables: Environment["variables"],
): CodeSnippet {
  const headers: string[] = [];

  for (const header of request.headers) {
    if (header.enabled) {
      headers.push(
        `      "${header.key}": "${resolveVariables(header.value, variables)}"`,
      );
    }
  }

  let authHeader = "";
  switch (request.auth.type) {
    case "basic":
      if (request.auth.username && request.auth.password) {
        const creds = btoa(
          `${resolveVariables(request.auth.username, variables)}:${resolveVariables(request.auth.password, variables)}`,
        );
        authHeader = `      "Authorization": "Basic ${creds}"`;
      }
      break;
    case "bearer":
      if (request.auth.token) {
        authHeader = `      "Authorization": "Bearer ${resolveVariables(request.auth.token, variables)}"`;
      }
      break;
    case "api-key":
      if (request.auth.keyName && request.auth.keyValue) {
        authHeader = `      "${resolveVariables(request.auth.keyName, variables)}": "${resolveVariables(request.auth.keyValue, variables)}"`;
      }
      break;
  }

  if (authHeader) {
    headers.push(authHeader);
  }

  const headersStr =
    headers.length > 0 ? "{\n" + headers.join(",\n") + "\n  }" : "{}";

  let bodyStr = "";
  if (request.method !== "GET" && request.method !== "HEAD") {
    const raw = resolveVariables(request.body.raw, variables);
    bodyStr = `,
  body: ${raw}`;
  }

  const queryParams = request.queryParams.filter((p) => p.enabled);
  let fullUrl = url;
  if (queryParams.length > 0) {
    const params = new URLSearchParams();
    for (const param of queryParams) {
      params.set(param.key, resolveVariables(param.value, variables));
    }
    const separator = url.includes("?") ? "&" : "?";
    fullUrl = `${url}${separator}${params.toString()}`;
  }

  return {
    language: "javascript",
    label: "Fetch API",
    code: `fetch("${fullUrl}", {
  method: "${request.method}",
  headers: ${headersStr}${bodyStr}
})
  .then((response) => response.text())
  .then((data) => console.log(data))
  .catch((error) => console.error(error));`,
  };
}

function generateCurlSnippet(
  request: Request,
  url: string,
  variables: Environment["variables"],
): CodeSnippet {
  const parts: string[] = [`curl -X ${request.method} "${url}"`];

  // Headers
  for (const header of request.headers) {
    if (header.enabled) {
      parts.push(
        `  -H "${header.key}: ${resolveVariables(header.value, variables)}"`,
      );
    }
  }

  // Auth
  switch (request.auth.type) {
    case "basic":
      if (request.auth.username && request.auth.password) {
        parts.push(
          `  -u "${resolveVariables(request.auth.username, variables)}:${resolveVariables(request.auth.password, variables)}"`,
        );
      }
      break;
    case "bearer":
      if (request.auth.token) {
        parts.push(
          `  -H "Authorization: Bearer ${resolveVariables(request.auth.token, variables)}"`,
        );
      }
      break;
    case "api-key":
      if (request.auth.keyName && request.auth.keyValue) {
        parts.push(
          `  -H "${resolveVariables(request.auth.keyName, variables)}: ${resolveVariables(request.auth.keyValue, variables)}"`,
        );
      }
      break;
  }

  // Body
  if (request.method !== "GET" && request.method !== "HEAD") {
    const raw = resolveVariables(request.body.raw, variables);
    parts.push(`  -d '${raw.replace(/'/g, "'\\''")}'`);
  }

  // Query params
  const queryParams = request.queryParams.filter((p) => p.enabled);
  if (queryParams.length > 0) {
    const params = new URLSearchParams();
    for (const param of queryParams) {
      params.set(param.key, resolveVariables(param.value, variables));
    }
    const separator = url.includes("?") ? "&" : "?";
    parts[0] = `${parts[0].split('"')[0]}"${url}${separator}${params.toString()}"`;
  }

  return {
    language: "bash",
    label: "cURL",
    code: parts.join(" \\\n"),
  };
}
