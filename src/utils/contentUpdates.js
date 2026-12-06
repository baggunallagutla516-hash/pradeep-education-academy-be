import mongoose from 'mongoose';
import { Worksheet } from '../models/Worksheet.js';
import { UnitTest } from '../models/UnitTest.js';
import { ChapterEndTest } from '../models/ChapterEndTest.js';
import { Assessment } from '../models/Assessment.js';
import { Dpp } from '../models/Dpp.js';
import { Quiz } from '../models/Quiz.js';
import { SlipTest } from '../models/SlipTest.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { ContentSeen } from '../models/ContentSeen.js';
import { ApiError } from './ApiError.js';
import { includeInStudentList } from './contentAccess.js';
import { buildAssignedClassFilter, classVisibilityForStudent } from './schoolClass.js';

const LIST_LIMIT = 50;

const SECTIONS = [
  {
    key: 'worksheet',
    label: 'Work sheets',
    Model: Worksheet,
    paths: { student: '/worksheets', educator: '/educator/worksheets' },
  },
  {
    key: 'unitTest',
    label: 'Exams',
    Model: UnitTest,
    paths: { student: '/unit-tests', educator: '/educator/unit-tests' },
  },
  {
    key: 'cet',
    label: 'C.E.T.',
    Model: ChapterEndTest,
    paths: { student: '/cets', educator: '/educator/cets' },
  },
  {
    key: 'assessment',
    label: 'Online assessments',
    Model: Assessment,
    paths: { student: '/assessments', educator: '/educator/assessments' },
  },
  {
    key: 'dpp',
    label: 'D.P.P.',
    Model: Dpp,
    paths: { student: '/dpps', educator: '/educator/dpps' },
  },
  {
    key: 'quiz',
    label: 'Quiz',
    Model: Quiz,
    paths: { student: '/quizzes', educator: '/educator/quizzes' },
    select: 'title updatedAt publishedAt createdAt accessMode playMode',
  },
  {
    key: 'slipTest',
    label: 'Slip tests',
    Model: SlipTest,
    paths: { student: '/slip-tests', educator: '/educator/slip-tests' },
  },
];

const SECTION_KEYS = new Set(SECTIONS.map((section) => section.key));

function studentClassId(user) {
  const value = user?.studentClass;
  if (!value) return null;
  if (typeof value === 'object' && value._id) return value._id;
  return value;
}

function activityAt(doc) {
  return doc.updatedAt || doc.publishedAt || doc.createdAt || null;
}

async function classFilterFor(audience, user) {
  if (audience === 'student') {
    return classVisibilityForStudent(studentClassId(user));
  }
  const { filter } = await buildAssignedClassFilter(user, '');
  return filter;
}

async function visibleQuizzes(docs, audience, userId) {
  const codeOnly = docs.filter(
    (doc) =>
      (doc.playMode || 'individual') !== 'classroom' && (doc.accessMode || 'both') === 'code'
  );
  let attempted = new Set();
  if (codeOnly.length) {
    const rows = await QuizAttempt.find({
      participantRole: audience,
      participantId: userId,
      quiz: { $in: codeOnly.map((doc) => doc._id) },
    })
      .select('quiz')
      .lean();
    attempted = new Set(rows.map((row) => String(row.quiz)));
  }

  return docs.filter((doc) => {
    if ((doc.playMode || 'individual') === 'classroom') return true;
    if ((doc.accessMode || 'both') !== 'code') return true;
    return attempted.has(String(doc._id));
  });
}

function visibleDocs(section, docs, audience) {
  if (section.key === 'quiz') return docs;
  if (audience === 'student') return docs.filter((doc) => includeInStudentList(doc));
  return docs;
}

async function collectUnread({ audience, user, onlyType = '' }) {
  const sections = onlyType ? SECTIONS.filter((section) => section.key === onlyType) : SECTIONS;
  const classFilter = await classFilterFor(audience, user);
  const seenQuery = { audience, userId: user._id };
  if (onlyType) seenQuery.contentType = onlyType;
  const seenRows = await ContentSeen.find(seenQuery)
    .select('contentType contentId seenAt')
    .lean();
  const seenAtByKey = new Map(
    seenRows.map((row) => [`${row.contentType}:${String(row.contentId)}`, row.seenAt])
  );

  const groups = await Promise.all(
    sections.map(async (section) => {
      const docs = await section.Model.find({ isPublished: true, ...classFilter })
        .select(section.select || 'title updatedAt publishedAt createdAt accessMode')
        .lean();
      const listed =
        section.key === 'quiz'
          ? await visibleQuizzes(docs, audience, user._id)
          : visibleDocs(section, docs, audience);
      return { section, listed };
    })
  );

  const counts = Object.fromEntries(SECTIONS.map((section) => [section.key, 0]));
  const items = [];

  groups.forEach(({ section, listed }) => {
    listed.forEach((doc) => {
      const updatedAt = activityAt(doc);
      const seenAt = seenAtByKey.get(`${section.key}:${String(doc._id)}`);
      const unread =
        !seenAt ||
        (updatedAt && new Date(seenAt).getTime() < new Date(updatedAt).getTime());
      if (!unread) return;
      counts[section.key] += 1;
      items.push({
        id: String(doc._id),
        contentType: section.key,
        title: doc.title || section.label,
        label: section.label,
        updatedAt,
        to: section.paths[audience],
      });
    });
  });

  items.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
  return { counts, items };
}

export async function listUnreadUpdates({ audience, user }) {
  const { counts, items } = await collectUnread({ audience, user });
  return {
    counts,
    total: items.length,
    items: items.slice(0, LIST_LIMIT),
  };
}

async function upsertSeen(audience, userId, targets) {
  if (!targets.length) return;
  const seenAt = new Date();
  const ops = targets.map((item) => ({
    updateOne: {
      filter: {
        audience,
        userId,
        contentType: item.contentType,
        contentId: new mongoose.Types.ObjectId(item.id),
      },
      update: { $set: { seenAt } },
      upsert: true,
    },
  }));

  for (let index = 0; index < ops.length; index += 400) {
    try {
      await ContentSeen.bulkWrite(ops.slice(index, index + 400), { ordered: false });
    } catch (err) {
      const writeErrors = err?.writeErrors || [];
      const onlyDuplicates =
        err?.code === 11000 ||
        (writeErrors.length > 0 && writeErrors.every((entry) => entry.code === 11000));
      if (!onlyDuplicates) throw err;
    }
  }
}

export async function markUpdatesSeen({ audience, user, body = {} }) {
  const markAll = body.all === true;
  const contentType = typeof body.contentType === 'string' ? body.contentType.trim() : '';
  const contentId = typeof body.contentId === 'string' ? body.contentId.trim() : '';

  if (!markAll && !SECTION_KEYS.has(contentType)) {
    throw new ApiError(400, 'Choose a section to mark as read');
  }
  if (contentId && !mongoose.Types.ObjectId.isValid(contentId)) {
    throw new ApiError(400, 'Update not found');
  }

  const { items } = await collectUnread({
    audience,
    user,
    onlyType: markAll ? '' : contentType,
  });
  const targets = items.filter((item) => {
    if (markAll) return true;
    if (item.contentType !== contentType) return false;
    if (contentId) return item.id === contentId;
    return true;
  });

  await upsertSeen(audience, user._id, targets);
}
