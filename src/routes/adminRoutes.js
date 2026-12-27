import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  adminLogin,
  adminLogout,
  forgotAdminPassword,
  getAdminMe,
  resetAdminPassword,
  verifyAdminResetOtp,
} from '../controllers/adminAuthController.js';
import { getDashboardStats } from '../controllers/adminDashboardController.js';
import {
  getStudent,
  listStudents,
  setStudentActive,
  softDeleteStudent,
  updateStudent,
  uploadStudentPhoto,
} from '../controllers/adminStudentController.js';
import {
  listEducators,
  getEducator,
  updateEducator,
  setEducatorActive,
  softDeleteEducator,
} from '../controllers/adminEducatorController.js';
import {
  createPost,
  deletePost,
  getPost,
  listPosts,
  updatePost,
} from '../controllers/adminPostController.js';
import {
  createNews,
  deleteNews,
  listNews,
  updateNews,
} from '../controllers/adminNewsController.js';
import {
  createOnlineClass,
  deleteOnlineClass,
  listAdminOnlineClasses,
  updateOnlineClass,
} from '../controllers/onlineClassController.js';
import {
  createCarouselSlide,
  deleteCarouselSlide,
  listCarouselSlides,
  updateCarouselSlide,
} from '../controllers/adminCarouselController.js';
import {
  createWorksheet,
  deleteWorksheet,
  getWorksheet,
  listWorksheets,
  updateWorksheet,
} from '../controllers/adminWorksheetController.js';
import {
  createUnitTest,
  deleteUnitTest,
  getUnitTest,
  listUnitTests,
  updateUnitTest,
} from '../controllers/adminUnitTestController.js';
import {
  createCet,
  deleteCet,
  getCet,
  listCets,
  updateCet,
} from '../controllers/adminCetController.js';
import {
  createAssessment,
  deleteAssessment,
  deleteAssessmentAttempt,
  getAssessment,
  listAssessmentResults,
  listAssessments,
  reattemptAssessment,
  releaseAssessmentResults,
  setAssessmentAttemptVisibility,
  updateAssessment,
} from '../controllers/adminAssessmentController.js';
import {
  createDpp,
  deleteDpp,
  deleteDppAttempt,
  getDpp,
  listDppResults,
  listDpps,
  reattemptDpp,
  releaseDppResults,
  setDppAttemptVisibility,
  updateDpp,
} from '../controllers/adminDppController.js';
import {
  createQuiz,
  deleteQuiz,
  deleteQuizAttempt,
  getQuiz,
  listQuizResults,
  listQuizzes,
  reattemptQuiz,
  releaseQuizResults,
  setQuizAttemptVisibility,
  updateQuiz,
} from '../controllers/adminQuizController.js';
import { emailResultCertificate } from '../controllers/adminCertificateController.js';
import { adminClassroom } from '../controllers/classroomQuizController.js';
import {
  createSlipTest,
  deleteSlipTest,
  deleteSlipTestAttempt,
  getSlipTest,
  listSlipTestResults,
  listSlipTests,
  reattemptSlipTest,
  releaseSlipTestResults,
  setSlipTestAttemptVisibility,
  updateSlipTest,
} from '../controllers/adminSlipTestController.js';
import {
  addParentToStudent,
  createParent,
  getParent,
  linkParentStudent,
  listParents,
  setParentActive,
  softDeleteParent,
  unlinkParentStudent,
  updateParent,
} from '../controllers/adminParentController.js';
import {
  deleteContactQuery,
  getContactQuery,
  listContactQueries,
  updateContactQueryStatus,
} from '../controllers/adminContactController.js';
import {
  createClass,
  deleteClass,
  getAdminSettings,
  removeSiteLogo,
  updateClass,
  updateUpiSettings,
  uploadSiteLogo,
} from '../controllers/adminSettingsController.js';
import {
  enableContentPayment,
  listContentPayments,
  lockContentPayment,
} from '../controllers/adminPaymentController.js';
import { protectAdmin } from '../middleware/adminAuth.js';
import {
  uploadLogo,
  uploadPoster,
  uploadCetAssets,
  uploadUnitTestAssets,
  uploadSlipTestAssets,
  uploadWorksheetAssets,
  uploadCarouselAssets,
  uploadProfilePhoto,
  uploadQuestionImage as uploadQuestionImageMiddleware,
  uploadCertificateImage,
} from '../middleware/upload.js';
import { uploadQuestionImage } from '../controllers/adminQuestionImageController.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many password reset requests. Please try again in 15 minutes.',
  },
});

const router = Router();

router.post('/login', loginLimiter, adminLogin);
router.post('/logout', adminLogout);
router.post('/forgot-password', forgotPasswordLimiter, forgotAdminPassword);
router.post('/verify-reset-otp', loginLimiter, verifyAdminResetOtp);
router.post('/reset-password', loginLimiter, resetAdminPassword);
router.get('/me', protectAdmin, getAdminMe);

router.get('/dashboard', protectAdmin, getDashboardStats);

router.post(
  '/results/:examType/:id/attempts/:attemptId/certificate-email',
  protectAdmin,
  uploadCertificateImage,
  emailResultCertificate
);

router.get('/students', protectAdmin, listStudents);
router.get('/students/:id', protectAdmin, getStudent);
router.patch('/students/:id', protectAdmin, updateStudent);
router.post('/students/:id/photo', protectAdmin, uploadProfilePhoto, uploadStudentPhoto);
router.patch('/students/:id/active', protectAdmin, setStudentActive);
router.delete('/students/:id', protectAdmin, softDeleteStudent);
router.post('/students/:id/parents', protectAdmin, addParentToStudent);

router.get('/educators', protectAdmin, listEducators);
router.get('/educators/:id', protectAdmin, getEducator);
router.patch('/educators/:id', protectAdmin, updateEducator);
router.patch('/educators/:id/active', protectAdmin, setEducatorActive);
router.delete('/educators/:id', protectAdmin, softDeleteEducator);

router.get('/parents', protectAdmin, listParents);
router.post('/parents', protectAdmin, createParent);
router.post('/parents/link', protectAdmin, linkParentStudent);
router.post('/parents/unlink', protectAdmin, unlinkParentStudent);
router.get('/parents/:id', protectAdmin, getParent);
router.patch('/parents/:id', protectAdmin, updateParent);
router.patch('/parents/:id/active', protectAdmin, setParentActive);
router.delete('/parents/:id', protectAdmin, softDeleteParent);

router.get('/posts', protectAdmin, listPosts);
router.get('/posts/:id', protectAdmin, getPost);
router.post('/posts', protectAdmin, uploadPoster, createPost);
router.patch('/posts/:id', protectAdmin, uploadPoster, updatePost);
router.delete('/posts/:id', protectAdmin, deletePost);

router.get('/news', protectAdmin, listNews);
router.post('/news', protectAdmin, createNews);
router.patch('/news/:id', protectAdmin, updateNews);
router.delete('/news/:id', protectAdmin, deleteNews);

router.get('/online-classes', protectAdmin, listAdminOnlineClasses);
router.post('/online-classes', protectAdmin, createOnlineClass);
router.patch('/online-classes/:id', protectAdmin, updateOnlineClass);
router.delete('/online-classes/:id', protectAdmin, deleteOnlineClass);

router.get('/carousel', protectAdmin, listCarouselSlides);
router.post('/carousel', protectAdmin, uploadCarouselAssets, createCarouselSlide);
router.patch('/carousel/:id', protectAdmin, uploadCarouselAssets, updateCarouselSlide);
router.delete('/carousel/:id', protectAdmin, deleteCarouselSlide);

router.get('/worksheets', protectAdmin, listWorksheets);
router.get('/worksheets/:id', protectAdmin, getWorksheet);
router.post('/worksheets', protectAdmin, uploadWorksheetAssets, createWorksheet);
router.patch('/worksheets/:id', protectAdmin, uploadWorksheetAssets, updateWorksheet);
router.delete('/worksheets/:id', protectAdmin, deleteWorksheet);

router.get('/unit-tests', protectAdmin, listUnitTests);
router.get('/unit-tests/:id', protectAdmin, getUnitTest);
router.post('/unit-tests', protectAdmin, uploadUnitTestAssets, createUnitTest);
router.patch('/unit-tests/:id', protectAdmin, uploadUnitTestAssets, updateUnitTest);
router.delete('/unit-tests/:id', protectAdmin, deleteUnitTest);

router.get('/cets', protectAdmin, listCets);
router.get('/cets/:id', protectAdmin, getCet);
router.post('/cets', protectAdmin, uploadCetAssets, createCet);
router.patch('/cets/:id', protectAdmin, uploadCetAssets, updateCet);
router.delete('/cets/:id', protectAdmin, deleteCet);

router.get('/assessments', protectAdmin, listAssessments);
router.get('/assessments/:id', protectAdmin, getAssessment);
router.get('/assessments/:id/results', protectAdmin, listAssessmentResults);
router.post('/assessments/:id/release-results', protectAdmin, releaseAssessmentResults);
router.post('/assessments/:id/attempts/:attemptId/reattempt', protectAdmin, reattemptAssessment);
router.patch(
  '/assessments/:id/attempts/:attemptId/visibility',
  protectAdmin,
  setAssessmentAttemptVisibility
);
router.delete('/assessments/:id/attempts/:attemptId', protectAdmin, deleteAssessmentAttempt);
router.post('/assessments', protectAdmin, createAssessment);
router.patch('/assessments/:id', protectAdmin, updateAssessment);
router.delete('/assessments/:id', protectAdmin, deleteAssessment);

router.get('/dpps', protectAdmin, listDpps);
router.get('/dpps/:id', protectAdmin, getDpp);
router.get('/dpps/:id/results', protectAdmin, listDppResults);
router.post('/dpps/:id/release-results', protectAdmin, releaseDppResults);
router.post('/dpps/:id/attempts/:attemptId/reattempt', protectAdmin, reattemptDpp);
router.patch('/dpps/:id/attempts/:attemptId/visibility', protectAdmin, setDppAttemptVisibility);
router.delete('/dpps/:id/attempts/:attemptId', protectAdmin, deleteDppAttempt);
router.post('/dpps', protectAdmin, createDpp);
router.patch('/dpps/:id', protectAdmin, updateDpp);
router.delete('/dpps/:id', protectAdmin, deleteDpp);

router.get('/quizzes', protectAdmin, listQuizzes);
router.get('/quizzes/:id/classroom', protectAdmin, adminClassroom.getClassroom);
router.post('/quizzes/:id/classroom', protectAdmin, adminClassroom.openClassroom);
router.patch('/quizzes/:id/classroom/groups', protectAdmin, adminClassroom.updateGroups);
router.post('/quizzes/:id/classroom/start', protectAdmin, adminClassroom.startClassroom);
router.post('/quizzes/:id/classroom/answer', protectAdmin, adminClassroom.answerClassroom);
router.post('/quizzes/:id/classroom/pass', protectAdmin, adminClassroom.passClassroom);
router.post('/quizzes/:id/classroom/next', protectAdmin, adminClassroom.nextQuestion);
router.post('/quizzes/:id/classroom/award', protectAdmin, adminClassroom.awardClassroom);
router.post('/quizzes/:id/classroom/finish', protectAdmin, adminClassroom.finishClassroom);
router.post('/quizzes/:id/classroom/results', protectAdmin, adminClassroom.publishResults);
router.get('/quizzes/:id', protectAdmin, getQuiz);
router.get('/quizzes/:id/results', protectAdmin, listQuizResults);
router.post('/quizzes/:id/release-results', protectAdmin, releaseQuizResults);
router.post('/quizzes/:id/attempts/:attemptId/reattempt', protectAdmin, reattemptQuiz);
router.patch('/quizzes/:id/attempts/:attemptId/visibility', protectAdmin, setQuizAttemptVisibility);
router.delete('/quizzes/:id/attempts/:attemptId', protectAdmin, deleteQuizAttempt);
router.post('/quizzes', protectAdmin, createQuiz);
router.patch('/quizzes/:id', protectAdmin, updateQuiz);
router.delete('/quizzes/:id', protectAdmin, deleteQuiz);

router.post('/question-images', protectAdmin, uploadQuestionImageMiddleware, uploadQuestionImage);

router.get('/slip-tests', protectAdmin, listSlipTests);
router.get('/slip-tests/:id', protectAdmin, getSlipTest);
router.get('/slip-tests/:id/results', protectAdmin, listSlipTestResults);
router.post('/slip-tests/:id/release-results', protectAdmin, releaseSlipTestResults);
router.post('/slip-tests/:id/attempts/:attemptId/reattempt', protectAdmin, reattemptSlipTest);
router.patch(
  '/slip-tests/:id/attempts/:attemptId/visibility',
  protectAdmin,
  setSlipTestAttemptVisibility
);
router.delete('/slip-tests/:id/attempts/:attemptId', protectAdmin, deleteSlipTestAttempt);
router.post('/slip-tests', protectAdmin, uploadSlipTestAssets, createSlipTest);
router.patch('/slip-tests/:id', protectAdmin, uploadSlipTestAssets, updateSlipTest);
router.delete('/slip-tests/:id', protectAdmin, deleteSlipTest);

router.get('/contact-queries', protectAdmin, listContactQueries);
router.get('/contact-queries/:id', protectAdmin, getContactQuery);
router.patch('/contact-queries/:id', protectAdmin, updateContactQueryStatus);
router.delete('/contact-queries/:id', protectAdmin, deleteContactQuery);

router.get('/settings', protectAdmin, getAdminSettings);
router.patch('/settings/upi', protectAdmin, updateUpiSettings);
router.post('/settings/logo', protectAdmin, uploadLogo, uploadSiteLogo);
router.delete('/settings/logo', protectAdmin, removeSiteLogo);
router.post('/settings/classes', protectAdmin, createClass);
router.patch('/settings/classes/:id', protectAdmin, updateClass);
router.delete('/settings/classes/:id', protectAdmin, deleteClass);

router.get('/payments/:contentType/:contentId', protectAdmin, listContentPayments);
router.post(
  '/payments/:contentType/:contentId/enable',
  protectAdmin,
  enableContentPayment
);
router.post(
  '/payments/:contentType/:contentId/lock',
  protectAdmin,
  lockContentPayment
);

export default router;
