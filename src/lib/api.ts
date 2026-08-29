const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

function parseError(err: any, fallback: string): string {
  if (!err) return fallback;
  if (typeof err.detail === "string") return err.detail;
  if (Array.isArray(err.detail)) {
    return err.detail.map((e: any) => e.msg || JSON.stringify(e)).join(", ");
  }
  if (typeof err.message === "string") return err.message;
  return fallback;
}

export async function registerUser(email: string, password: string, fullName: string) {
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, full_name: fullName }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Registration failed"));
  }
  return res.json();
}

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Login failed"));
  }
  return res.json();
}

export async function startInterviewSession(payload: {
  candidate_name: string;
  target_role: string;
  job_description: string;
  resume_text: string;
}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/api/v1/interviews/start`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Failed to start interview session"));
  }
  return res.json();
}

export async function submitAnswer(payload: {
  session_id: string;
  question_number: number;
  user_answer: string;
  audio_wpm?: number;
  filler_word_count?: number;
  silence_duration?: number;
}) {
  const res = await fetch(`${API_BASE_URL}/api/v1/interviews/submit-answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Failed to submit answer"));
  }
  return res.json();
}

export async function submitProbeAnswer(payload: {
  session_id: string;
  question_number: number;
  probing_answer: string;
}) {
  const res = await fetch(`${API_BASE_URL}/api/v1/interviews/submit-probe-answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Failed to submit follow-up answer"));
  }
  return res.json();
}

export async function fetchAnalytics(sessionId: string) {
  const res = await fetch(`${API_BASE_URL}/api/v1/analytics/${sessionId}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Failed to fetch analytics"));
  }
  return res.json();
}

export async function parsePdfResume(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE_URL}/api/v1/resume/parse-pdf`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Failed to parse PDF resume"));
  }
  return res.json();
}

export async function getCurrentUser(token: string) {
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(parseError(err, "Failed to fetch user profile"));
  }
  return res.json();
}
