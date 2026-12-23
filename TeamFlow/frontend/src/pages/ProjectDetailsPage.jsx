
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConfirmationModal from "../components/common/ConfirmationModal";
import DetailsPanel from "../components/common/DetailsPanel";
import useAuth from "../hooks/useAuth";

import {
  getProjectById,
  updateProject
} from "../services/projectService";

import {
  getProjectMembers,
  getAvailableProjectMembers,
  addProjectMember,
  removeProjectMember
} from "../services/memberService";

import ProjectMembers from "../components/Projects/ProjectMembers";
import ProjectForm from "../components/Projects/ProjectForm";

function ProjectDetailsPage() {
  const { id } = useParams();
  const { token, user } = useAuth();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [availableMembers, setAvailableMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [teamLoading, setTeamLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const [selectedMember, setSelectedMember] = useState(null);
  const [showRemoveModal, setShowRemoveModal] = useState(false);

  const isTeamMember = user?.role === "Team Member";
  const isManager = user?.role === "Project Manager";

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getProjectById(id, token);
      setProject(result.data);

      if (!isTeamMember) {
        const memberResult = await getProjectMembers(id, token);
        setMembers(memberResult.data || []);
      }

      if (isManager) {
        const availableResult = await getAvailableProjectMembers(id, token);
        setAvailableMembers(availableResult.data || []);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [id, token, isTeamMember, isManager]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = project?.currentDeadline
    ? new Date(project.currentDeadline)
    : null;

  const isOverdue =
    project?.status !== "Completed" &&
    deadline &&
    deadline < today;

  const refreshTeam = useCallback(async () => {
    const memberResult = await getProjectMembers(id, token);
    const availableResult = await getAvailableProjectMembers(id, token);

    setMembers(memberResult.data || []);
    setAvailableMembers(availableResult.data || []);
  }, [id, token]);

  const handleAddMember = useCallback(async (userId) => {
    setTeamLoading(true);
    setError("");

    try {
      await addProjectMember(id, userId, token);
      await refreshTeam();
    } catch (error) {
      setError(error.message);
    } finally {
      setTeamLoading(false);
    }
  }, [id, token, refreshTeam]);

  const handleRemoveMember = (userId) => {
    if (!userId) return;

    const member = members.find(
      (item) => item.userId?._id === userId
    );

    if (!member) return;

    setSelectedMember(member);
    setShowRemoveModal(true);
  };

  const confirmRemoveMember = async () => {
    if (!selectedMember) return;

    setTeamLoading(true);
    setError("");

    try {
      await removeProjectMember(
        id,
        selectedMember.userId._id,
        token
      );

      await refreshTeam();

      setShowRemoveModal(false);
      setSelectedMember(null);
    } catch (error) {
      setError(error.message);
    } finally {
      setTeamLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setSaving(true);
    setError("");

    try {
      await updateProject(id, data, token);
      const result = await getProjectById(id, token);
      setProject(result.data);
      setEditing(false);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-4">Loading project details...</p>;

  if (!project) {
    return (
      <div className="container-fluid py-4 px-3">
        <div className="alert alert-danger">
          {error || "Project not found."}
        </div>

        <Link to="/projects" className="btn btn-secondary">
          Back to Projects
        </Link>
      </div>
    );
  }

  const details = [
    ["Project Manager", project.projectManager?.name || "-"],
    ["Start Date", formatDate(project.startDate)],
    ["Original Deadline", formatDate(project.originalDeadline)],
    ["Current Deadline", formatDate(project.currentDeadline)]
  ];

  return (
    <div className="container-fluid py-4 px-3">
      <Link to="/projects" className="btn btn-outline-secondary mb-3">
        Back to Projects
      </Link>

      {error && <div className="alert alert-danger">{error}</div>}

      {editing ? (
        <ProjectForm
          initialData={project}
          isEditing
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          loading={saving}
        />
      ) : (
        <DetailsPanel
          title={project.projectName}
          status={project.status}
          showStatus={project.status !== "Not Started"}
          overdue={Boolean(isOverdue)}
          description={project.description}
          details={details}
          canEdit={isManager}
          onEdit={() => setEditing(true)}
          editButtonText="Edit Project"
          editDisabled={saving}
        />
      )}

      {!isTeamMember && !editing && (
        <div className="dashboard-panel shadow-lg p-4">
          <h5 className="fw-semibold mb-3">Project Team</h5>

          <ProjectMembers
            members={members}
            availableMembers={availableMembers}
            isManager={isManager}
            onAdd={handleAddMember}
            onRemove={handleRemoveMember}
            loading={teamLoading}
          />
        </div>
      )}

      <ConfirmationModal
        show={showRemoveModal}
        title="Remove Team Member"
        message={`Are you sure you want to remove ${selectedMember?.userId?.name} from this project?`}
        onConfirm={confirmRemoveMember}
        onCancel={() => {
          setShowRemoveModal(false);
          setSelectedMember(null);
        }}
        loading={teamLoading}
      />
    </div>
  );
}

export default ProjectDetailsPage;
