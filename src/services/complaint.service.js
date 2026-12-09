const complaintRepo = require('../repositories/complaint.repo');
const { triageComplaint } = require('./triage.service');
const { assertCanAssign, assertValidTransition } = require('./status.service');
const { findSimilarComplaints } = require('./similarity.service');
const { draftReply } = require('./aiReply.service');
const { AppError, ERROR_CODES } = require('../utils/errors');
const { normalizeForDuplicate } = require('../utils/normalize');
const {
  validateCreateComplaint,
  validateListQuery,
  validateAssignBody,
  validateStatusBody,
  validateSimilarQuery,
  validateDraftReplyBody,
} = require('../utils/validators');

async function draftComplaintReply(id, body) {
  const complaint = await getComplaintById(id); // 404 first
  const options = validateDraftReplyBody(body); // 400 second
  return draftReply(complaint, options);
}

async function createComplaint(body) {
  const input = validateCreateComplaint(body);

  const normalizedRoom = normalizeForDuplicate(input.room);
  const normalizedText = normalizeForDuplicate(input.text);

  const existingId = await complaintRepo.findActiveDuplicate({
    studentId: input.studentId,
    hall: input.hall,
    normalizedRoom,
    normalizedText,
  });

  if (existingId !== null) {
    throw new AppError(
      409,
      ERROR_CODES.DUPLICATE_COMPLAINT,
      'An identical non-closed complaint already exists',
      { existingId }
    );
  }

  const openCount = await complaintRepo.countNonClosedByStudent(input.studentId);
  if (openCount >= 3) {
    throw new AppError(
      429,
      ERROR_CODES.TOO_MANY_OPEN,
      'Student already has 3 non-closed complaints'
    );
  }

  const triage = triageComplaint(input.text);

  return complaintRepo.createComplaint({
    ...input,
    normalizedRoom,
    normalizedText,
    ...triage,
  });
}

async function getComplaintById(id) {
  const complaint = await complaintRepo.findById(id);
  if (!complaint) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, `Complaint ${id} not found`);
  }
  return complaint;
}

async function listComplaints(query) {
  const parsed = validateListQuery(query);
  return complaintRepo.listComplaints(parsed);
}

async function assignComplaint(id, body) {
  const complaint = await getComplaintById(id); // 404 first
  const assignee = validateAssignBody(body);    // 400 second
  assertCanAssign(complaint.status);            // 409 third

  return complaintRepo.updateAssignee(id, assignee);
}

async function updateComplaintStatus(id, body) {
  const complaint = await getComplaintById(id); // 404 first
  const nextStatus = validateStatusBody(body);  // 400 second
  assertValidTransition(complaint.status, nextStatus, complaint.assignee); // 409 third

  return complaintRepo.updateStatus(id, nextStatus);
}

async function getStats() {
  return complaintRepo.getStats();
}

async function getSimilarComplaints(id, query) {
  const target = await getComplaintById(id); // 404 first
  const { k } = validateSimilarQuery(query); // 400 second
  const allComplaints = await complaintRepo.findAllForSimilarity();
  const similar = findSimilarComplaints(target, allComplaints, k);

  return {
    id: target.id,
    similar,
  };
}

module.exports = {
  createComplaint,
  getComplaintById,
  listComplaints,
  assignComplaint,
  updateComplaintStatus,
  getStats,
  getSimilarComplaints,
  draftComplaintReply
};