import { apiRequest } from "./api";

export function getProjectActivities(projectId, token) {
  return apiRequest(`/api/activity-logs/projects/${projectId}`, {
    token
  });
}