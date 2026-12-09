const complaintService = require('../services/complaint.service');

async function create(req, res, next) {
  try {
    const complaint = await complaintService.createComplaint(req.body);
    return res.status(201).json(complaint);
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const complaint = await complaintService.getComplaintById(req.complaintId);
    return res.status(200).json(complaint);
  } catch (err) {
    return next(err);
  }
}

async function list(req, res, next) {
  try {
    const result = await complaintService.listComplaints(req.query);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  create,
  getById,
  list,
  assign,
  updateStatus,
  getSimilar,
  draftReply
};

async function draftReply(req, res, next) {
  try {
    const result = await complaintService.draftComplaintReply(req.complaintId, req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function assign(req, res, next) {
  try {
    const updated = await complaintService.assignComplaint(req.complaintId, req.body);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const updated = await complaintService.updateComplaintStatus(req.complaintId, req.body);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
}

async function getSimilar(req, res, next) {
  try {
    const result = await complaintService.getSimilarComplaints(req.complaintId, req.query);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}