import type { FormData, ProgressData } from "../context/FormDataContext";

type SessionPayload = {
  formData: FormData;
  progress: ProgressData;
  lastModified: string;
};

type SessionFile = {
  code: string;
  payload: string;
  lastModified: string;
  version: number;
};

type DeserialiseSuccess = {
  success: true;
  formData: FormData;
  progress: ProgressData;
  lastModified: string;
};

type DeserialiseError = {
  success: false;
  error: string;
};

export type DeserialiseResult = DeserialiseSuccess | DeserialiseError;

export function generateSessionCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "LB-";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function serialiseSession(
  formData: FormData,
  progress: ProgressData,
): { code: string; payload: string; lastModified: string } {
  const code = generateSessionCode();
  const lastModified = new Date().toISOString();
  const sessionData: SessionPayload = { formData, progress, lastModified };
  const jsonString = JSON.stringify(sessionData);
  const base64 = btoa(unescape(encodeURIComponent(jsonString)));
  const payload = `${code}:${base64}`;
  return { code, payload, lastModified };
}

export function deserialiseSession(input: string): DeserialiseResult {
  try {
    // Try parsing as a JSON file first
    let base64Data: string;
    try {
      const fileData = JSON.parse(input) as SessionFile;
      if (fileData.payload && fileData.version) {
        const parts = fileData.payload.split(":");
        if (parts.length < 2) {
          return { success: false, error: "Invalid session file format." };
        }
        base64Data = parts.slice(1).join(":");
      } else {
        return { success: false, error: "Invalid session file format." };
      }
    } catch {
      // Not JSON — treat as a session code string (LB-XXXXXX:base64data)
      const parts = input.split(":");
      if (parts.length < 2 || !parts[0].startsWith("LB-")) {
        return {
          success: false,
          error:
            "Invalid session code. Expected format: LB-XXXXXX:encoded_data",
        };
      }
      base64Data = parts.slice(1).join(":");
    }

    const jsonString = decodeURIComponent(escape(atob(base64Data)));
    const sessionData = JSON.parse(jsonString) as SessionPayload;

    if (!sessionData.formData || !sessionData.progress) {
      return { success: false, error: "Session data is incomplete or corrupt." };
    }

    return {
      success: true,
      formData: sessionData.formData,
      progress: sessionData.progress,
      lastModified: sessionData.lastModified,
    };
  } catch {
    return {
      success: false,
      error: "Could not restore session. The code or file may be corrupt.",
    };
  }
}

export function downloadSessionFile(code: string, payload: string): void {
  const fileData: SessionFile = {
    code,
    payload,
    lastModified: new Date().toISOString(),
    version: 1,
  };
  const blob = new Blob([JSON.stringify(fileData, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `label-buster-${code}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
