const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export async function checkBackendHealth() {
  const startTime = performance.now();
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/health`, {
      headers: {
        'Accept': 'application/json',
      },
    });
  } catch (err) {
    throw new Error(`Unable to reach backend service at ${API_BASE_URL}/health: ${err.message}`);
  }

  const latency = Math.round(performance.now() - startTime);

  if (!response.ok) {
    throw new Error(`Backend returned status ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  return {
    ...data,
    latencyMs: latency,
  };
}

export async function getRootInfo() {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/`, {
      headers: {
        'Accept': 'application/json',
      },
    });
  } catch (err) {
    throw new Error(`Unable to connect to TruHire backend at ${API_BASE_URL}/: ${err.message}`);
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch root metadata: ${response.status}`);
  }
  return await response.json();
}

export async function getApiV1Status() {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/status`, {
      headers: {
        'Accept': 'application/json',
      },
    });
  } catch (err) {
    throw new Error(`Unable to connect to TruHire backend at ${API_BASE_URL}/api/v1/status: ${err.message}`);
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch API v1 status: ${response.status}`);
  }
  return await response.json();
}

export async function submitApplication({ fullName, email, coverLetter, resumeFile, website, telemetry }) {
  const formData = new FormData();
  formData.append('full_name', fullName);
  formData.append('email', email);
  if (coverLetter && coverLetter.trim()) {
    formData.append('cover_letter', coverLetter.trim());
  }
  if (typeof website === 'string') {
    formData.append('website', website);
  }
  if (telemetry) {
    formData.append('telemetry', JSON.stringify(telemetry));
  }
  formData.append('resume', resumeFile);

  // Let browser automatically calculate multipart/form-data boundary
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/applications/submit`, {
      method: 'POST',
      body: formData,
    });
  } catch (networkErr) {
    throw new Error(
      `Unable to reach backend server at ${API_BASE_URL} (${networkErr.message}). Ensure backend is running and reachable.`
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorDetail = data?.detail || `Submission failed with HTTP ${response.status}`;
    throw new Error(errorDetail);
  }

  return data;
}

export async function listApplications(filters = {}) {
  const params = new URLSearchParams();
  if (filters.review_status) params.set('review_status', filters.review_status);
  if (filters.writing_observation) params.set('writing_observation', filters.writing_observation);
  if (filters.behavioral_observation) params.set('behavioral_observation', filters.behavioral_observation);
  if (filters.limit !== undefined) params.set('limit', String(filters.limit));
  if (filters.offset !== undefined) params.set('offset', String(filters.offset));

  const qs = params.toString();
  const url = `${API_BASE_URL}/api/v1/applications${qs ? `?${qs}` : ''}`;

  let response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (err) {
    throw new Error(`Unable to fetch applications: ${err.message}`);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || `Failed to load applications (HTTP ${response.status})`);
  }
  return data;
}

export async function getApplicationDetail(applicationId) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/applications/${encodeURIComponent(applicationId)}`, {
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    throw new Error(`Unable to fetch application details: ${err.message}`);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || `Failed to load application details (HTTP ${response.status})`);
  }
  return data;
}

export async function updateApplicationReview(applicationId, payload) {
  let response;
  try {
    response = await fetch(
      `${API_BASE_URL}/api/v1/applications/${encodeURIComponent(applicationId)}/review`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );
  } catch (err) {
    throw new Error(`Unable to save review: ${err.message}`);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || `Failed to save review (HTTP ${response.status})`);
  }
  return data;
}
