
import { apiRequest } from "./api";

export function getProjects(token, search = "") {
  const query = search
    ? `?search=${encodeURIComponent(search)}`
    : "";

  return apiRequest(`/api/projects${query}`, {
    token
  });
}

export function createProject(data, token) {
  return apiRequest("/api/projects", {
    method: "POST",
    token,
    body: JSON.stringify(data)
  });
}

export function getProjectById(projectId, token) {
  return apiRequest(`/api/projects/${projectId}`, {
    token
  });
}
