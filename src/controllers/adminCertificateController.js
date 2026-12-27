import { Quiz } from '../models/Quiz.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Assessment } from '../models/Assessment.js';
import { AssessmentAttempt } from '../models/AssessmentAttempt.js';
import { Dpp } from '../models/Dpp.js';
import { DppAttempt } from '../models/DppAttempt.js';
import { SlipTest } from '../models/SlipTest.js';
import { SlipTestAttempt } from '../models/SlipTestAttempt.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { loadParticipantsByRole, participantKey } from '../utils/examParticipant.js';
import { sendResultCertificateEmail } from '../utils/mailer.js';

const EXAM_TYPES = {
  quizzes: {
    kind: 'Quiz',
    examModel: Quiz,
    attemptModel: QuizAttempt,
    examField: 'quiz',
    missingExam: 'Quiz not found',
  },
  assessments: {
    kind: 'Assessment',
    examModel: Assessment,
    attemptModel: AssessmentAttempt,
    examField: 'assessment',
    missingExam: 'Assessment not found',
  },
  dpps: {
    kind: 'DPP',
    examModel: Dpp,
    attemptModel: DppAttempt,
    examField: 'dpp',
    missingExam: 'DPP not found',
  },
  'slip-tests': {
    kind: 'Slip test',
    examModel: SlipTest,
    attemptModel: SlipTestAttempt,
    examField: 'slipTest',
    missingExam: 'Slip test not found',
  },
};

export const emailResultCertificate = asyncHandler(async (req, res) => {
  const config = EXAM_TYPES[req.params.examType];
  if (!config) throw new ApiError(400, 'Unknown result type');

  const exam = await config.examModel.findById(req.params.id);
  if (!exam) throw new ApiError(404, config.missingExam);

  const attempt = await config.attemptModel.findOne({
    _id: req.params.attemptId,
    [config.examField]: exam._id,
    status: 'submitted',
  });
  if (!attempt) throw new ApiError(404, 'Submitted result not found');

  if (!req.file?.buffer) {
    throw new ApiError(400, 'Certificate image is required');
  }

  const participants = await loadParticipantsByRole([attempt]);
  const person = participants.get(participantKey(attempt));
  const email = String(person?.email || '').trim();
  if (!email) {
    throw new ApiError(400, 'This participant has no email address');
  }

  const notify = await sendResultCertificateEmail({
    to: email,
    studentName: person?.fullName || 'Participant',
    activityTitle: exam.title,
    activityKind: config.kind,
    scoredMarks: attempt.scoredMarks,
    totalMarks: attempt.totalMarks,
    percentage: attempt.percentage,
    fileName: req.file.originalname || 'certificate.png',
    fileBuffer: req.file.buffer,
  });

  if (!notify.sent) {
    throw new ApiError(
      503,
      'Email is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS to send certificates.'
    );
  }

  res.status(200).json({
    success: true,
    message: `Certificate sent to ${email}.`,
    data: { emailed: true, email },
  });
});
