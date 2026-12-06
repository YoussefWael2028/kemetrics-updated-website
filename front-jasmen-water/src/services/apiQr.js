import axios from "./axios";

function authHeaders() {
  return { access_token: localStorage.getItem("WATER_USER_TOKEN") };
}

export async function createQrSession() {
  const response = await axios.post("auth/v1/QrSession");
  return response.data;
}

export async function pollQrSession({ code, secret }) {
  const response = await axios.post(
    "auth/v1/QrSession/Status",
    { code, secret },
    {
      validateStatus: (status) =>
        (status >= 200 && status < 300) || status === 410,
    },
  );
  return { status: response.status, data: response.data };
}

export async function getQrSessionInfo(code) {
  const response = await axios.get(`auth/v1/QrSession/${code}`, {
    headers: authHeaders(),
  });
  return response.data;
}

export async function approveQrSession(code) {
  const response = await axios.post(
    "auth/v1/QrSession/Approve",
    { code },
    { headers: authHeaders() },
  );
  return response.data;
}

export async function issueQrToken(payload) {
  const response = await axios.post("auth/v1/QrToken/Issue", payload, {
    headers: authHeaders(),
  });
  return response.data;
}

export async function loginWithQrToken(token) {
  const response = await axios.post("auth/v1/QrToken/Login", { token });
  return response.data;
}

export async function listQrTokens(userId) {
  const response = await axios.get("auth/v1/QrToken", {
    params: { userId },
    headers: authHeaders(),
  });
  return response.data;
}

export async function revokeQrToken(id) {
  const response = await axios.delete(`auth/v1/QrToken/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
}