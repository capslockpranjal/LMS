import type { Core } from '@strapi/strapi';
import { factories } from '@strapi/strapi';
import { ROLES, getRoleName, hasRole, forbidden, isCourseInstructor, stripQuizAnswers } from '../../../utils/rbac';

type QuizQuestion = {
  id?: string | number;
  question?: string;
  options?: string[];
  correctIndex?: number;
};

function sanitizeQuizForStudent(quiz: Record<string, unknown>) {
  return {
    ...quiz,
    questions: stripQuizAnswers(quiz.questions),
  };
}

async function getQuizCourseId(strapi: Core.Strapi, quizId: number) {
  const quiz = await strapi.db.query('api::quiz.quiz').findOne({
    where: { id: quizId },
    populate: ['course'],
  });
  return (quiz?.course as { id?: number } | null)?.id;
}

export default factories.createCoreController('api::quiz.quiz', ({ strapi }) => ({
  async find(ctx) {
    const { data, meta } = await super.find(ctx);
    const roleName = ctx.state.user ? await getRoleName(strapi, ctx.state.user.id) : null;

    if (hasRole(roleName, ROLES.STUDENT) && data) {
      const rows = Array.isArray(data) ? data : [data];
      const sanitized = rows.map((item: Record<string, unknown>) => sanitizeQuizForStudent(item));
      return { data: Array.isArray(data) ? sanitized : sanitized[0], meta };
    }
    return { data, meta };
  },

  async findOne(ctx) {
    const { data, meta } = await super.findOne(ctx);
    const roleName = ctx.state.user ? await getRoleName(strapi, ctx.state.user.id) : null;

    if (hasRole(roleName, ROLES.STUDENT) && data) {
      return {
        data: sanitizeQuizForStudent(data as Record<string, unknown>),
        meta,
      };
    }
    return { data, meta };
  },

  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);

    const courseId = ctx.request.body?.data?.course;
    if (hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return super.create(ctx);
    if (hasRole(roleName, ROLES.INSTRUCTOR) && courseId) {
      const owns = await isCourseInstructor(strapi, user.id, Number(courseId));
      if (owns) return super.create(ctx);
    }
    return forbidden(ctx);
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);

    if (hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return super.update(ctx);

    const quizId = Number(ctx.params.id);
    const courseId = await getQuizCourseId(strapi, quizId);
    if (hasRole(roleName, ROLES.INSTRUCTOR) && courseId) {
      const owns = await isCourseInstructor(strapi, user.id, courseId);
      if (owns) return super.update(ctx);
    }
    return forbidden(ctx);
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);

    if (hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return super.delete(ctx);

    const quizId = Number(ctx.params.id);
    const courseId = await getQuizCourseId(strapi, quizId);
    if (hasRole(roleName, ROLES.INSTRUCTOR) && courseId) {
      const owns = await isCourseInstructor(strapi, user.id, courseId);
      if (owns) return super.delete(ctx);
    }
    return forbidden(ctx);
  },

  async submit(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.STUDENT)) return forbidden(ctx);

    const quizKey = ctx.params.id;
    let quiz = await strapi.db.query('api::quiz.quiz').findOne({
      where: { documentId: quizKey },
      populate: ['course'],
    });
    if (!quiz && !Number.isNaN(Number(quizKey))) {
      quiz = await strapi.db.query('api::quiz.quiz').findOne({
        where: { id: Number(quizKey) },
        populate: ['course'],
      });
    }
    if (!quiz) return ctx.notFound('Quiz not found');

    const quizId = quiz.id as number;
    const { answers } = ctx.request.body as { answers?: number[] };

    if (!Array.isArray(answers)) return ctx.badRequest('answers must be an array of numbers');

    const courseId = (quiz.course as { id?: number } | null)?.id;
    if (!courseId) return ctx.badRequest('Quiz is not linked to a course');

    const enrollment = await strapi.db.query('api::enrollment.enrollment').findOne({
      where: { student: user.id, course: courseId },
    });
    if (!enrollment) return forbidden(ctx);

    const questions = (quiz.questions as QuizQuestion[]) || [];
    const totalQuestions = questions.length;
    let correctCount = 0;

    questions.forEach((q, index) => {
      if (typeof q.correctIndex === 'number' && answers[index] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const score = totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);

    const attempt = await strapi.db.query('api::quiz-attempt.quiz-attempt').create({
      data: {
        student: user.id,
        quiz: quizId,
        answers,
        score,
        totalQuestions,
        correctCount,
      },
    });

    ctx.body = {
      data: {
        id: attempt.id,
        score,
        totalQuestions,
        correctCount,
        progressPercent: score,
      },
    };
  },
}));
