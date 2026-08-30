import type { Core } from '@strapi/strapi';
import { ROLES } from '../utils/rbac';

const CUSTOM_ROLES = [
  { name: ROLES.ADMIN, description: 'Full system administrator', type: 'authenticated' },
  { name: ROLES.CONTENT_MANAGER, description: 'Manages courses and blog content', type: 'authenticated' },
  { name: ROLES.INSTRUCTOR, description: 'Creates and manages own courses', type: 'authenticated' },
];

const PUBLIC_ACTIONS = [
  'plugin::users-permissions.auth.callback',
  'plugin::users-permissions.auth.register',
  'plugin::users-permissions.auth.emailConfirmation',
  'plugin::users-permissions.auth.forgotPassword',
  'plugin::users-permissions.auth.resetPassword',
  'api::course.course.find',
  'api::course.course.findOne',
  'api::lesson.lesson.find',
  'api::lesson.lesson.findOne',
  'api::blog-post.blog-post.find',
  'api::blog-post.blog-post.findOne',
];

const AUTHENTICATED_ACTIONS = [
  'plugin::users-permissions.user.me',
  'plugin::users-permissions.auth.changePassword',
  'api::admin.admin.me',
  'api::course.course.find',
  'api::course.course.findOne',
  'api::lesson.lesson.find',
  'api::lesson.lesson.findOne',
  'api::quiz.quiz.find',
  'api::quiz.quiz.findOne',
  'api::blog-post.blog-post.find',
  'api::blog-post.blog-post.findOne',
  'api::enrollment.enrollment.enroll',
  'api::enrollment.enrollment.mine',
  'api::lesson-progress.lesson-progress.complete',
  'api::course.course.getProgress',
  'api::quiz.quiz.submit',
];

const ADMIN_EXTRA_ACTIONS = [
  'api::admin.admin.stats',
  'api::admin.admin.updateUserRole',
  'api::course.course.create',
  'api::course.course.update',
  'api::course.course.delete',
  'api::lesson.lesson.create',
  'api::lesson.lesson.update',
  'api::lesson.lesson.delete',
  'api::quiz.quiz.create',
  'api::quiz.quiz.update',
  'api::quiz.quiz.delete',
  'api::blog-post.blog-post.create',
  'api::blog-post.blog-post.update',
  'api::blog-post.blog-post.delete',
  'api::enrollment.enrollment.find',
  'api::enrollment.enrollment.findOne',
  'api::lesson-progress.lesson-progress.find',
  'api::lesson-progress.lesson-progress.findOne',
  'api::quiz-attempt.quiz-attempt.find',
  'api::quiz-attempt.quiz-attempt.findOne',
];

const CONTENT_MANAGER_ACTIONS = [
  'api::course.course.create',
  'api::course.course.update',
  'api::course.course.delete',
  'api::lesson.lesson.create',
  'api::lesson.lesson.update',
  'api::lesson.lesson.delete',
  'api::quiz.quiz.create',
  'api::quiz.quiz.update',
  'api::quiz.quiz.delete',
  'api::blog-post.blog-post.create',
  'api::blog-post.blog-post.update',
  'api::blog-post.blog-post.delete',
  'api::enrollment.enrollment.find',
  'api::enrollment.enrollment.findOne',
  'api::lesson-progress.lesson-progress.find',
  'api::lesson-progress.lesson-progress.findOne',
  'api::course.course.getProgress',
];

const INSTRUCTOR_ACTIONS = [
  'api::course.course.create',
  'api::course.course.update',
  'api::course.course.delete',
  'api::lesson.lesson.create',
  'api::lesson.lesson.update',
  'api::lesson.lesson.delete',
  'api::quiz.quiz.create',
  'api::quiz.quiz.update',
  'api::quiz.quiz.delete',
  'api::enrollment.enrollment.find',
  'api::enrollment.enrollment.findOne',
  'api::lesson-progress.lesson-progress.find',
  'api::lesson-progress.lesson-progress.findOne',
  'api::course.course.getProgress',
];

const STUDENT_ACTIONS = [
  'api::enrollment.enrollment.enroll',
  'api::enrollment.enrollment.mine',
  'api::lesson-progress.lesson-progress.complete',
  'api::course.course.getProgress',
  'api::quiz.quiz.submit',
  'api::quiz-attempt.quiz-attempt.find',
  'api::quiz-attempt.quiz-attempt.findOne',
];

async function ensureRole(strapi: Core.Strapi, role: { name: string; description: string; type: string }) {
  const existing = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { name: role.name },
  });
  if (existing) return existing;
  return strapi.db.query('plugin::users-permissions.role').create({ data: role });
}

async function grantPermissions(strapi: Core.Strapi, roleId: number, actions: string[]) {
  for (const action of actions) {
    const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
      where: { action, role: roleId },
    });
    if (!existing) {
      await strapi.db.query('plugin::users-permissions.permission').create({
        data: { action, role: roleId },
      });
    }
  }
}

async function ensureUser(
  strapi: Core.Strapi,
  opts: { username: string; email: string; password: string; roleId: number }
) {
  const existing = await strapi.db.query('plugin::users-permissions.user').findOne({
    where: { email: opts.email },
  });
  if (existing) return existing;

  return strapi.plugin('users-permissions').service('user').add({
    username: opts.username,
    email: opts.email,
    password: opts.password,
    role: opts.roleId,
    confirmed: true,
    provider: 'local',
  });
}

export async function bootstrapLms(strapi: Core.Strapi) {
  const roles: Record<string, { id: number; name: string }> = {};

  // Strapi register assigns the role whose type matches default_role ("authenticated").
  // Rename the built-in Authenticated role to Student for LMS semantics.
  const studentRole = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: 'authenticated' },
  });
  if (studentRole && studentRole.name !== ROLES.STUDENT) {
    await strapi.db.query('plugin::users-permissions.role').update({
      where: { id: studentRole.id },
      data: { name: ROLES.STUDENT, description: 'Enrolls in courses and tracks progress' },
    });
    roles[ROLES.STUDENT] = { ...studentRole, name: ROLES.STUDENT };
  } else if (studentRole) {
    roles[ROLES.STUDENT] = studentRole;
  }

  for (const roleDef of CUSTOM_ROLES) {
    const role = await ensureRole(strapi, roleDef);
    roles[roleDef.name] = role;
  }

  const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' },
  });

  if (publicRole) await grantPermissions(strapi, publicRole.id, PUBLIC_ACTIONS);

  if (roles[ROLES.STUDENT]) {
    await grantPermissions(strapi, roles[ROLES.STUDENT].id, [
      ...AUTHENTICATED_ACTIONS,
      ...STUDENT_ACTIONS,
    ]);
  }

  const duplicateStudents = await strapi.db.query('plugin::users-permissions.role').findMany({
    where: { name: ROLES.STUDENT },
  });
  if (duplicateStudents.length > 1 && roles[ROLES.STUDENT]) {
    const keepId = roles[ROLES.STUDENT].id;
    for (const role of duplicateStudents) {
      if (role.id === keepId) continue;
      const users = await strapi.db.query('plugin::users-permissions.user').findMany({
        where: { role: role.id },
      });
      for (const user of users) {
        await strapi.db.query('plugin::users-permissions.user').update({
          where: { id: user.id },
          data: { role: keepId },
        });
      }
      await strapi.db.query('plugin::users-permissions.role').delete({ where: { id: role.id } });
    }
  }

  await grantPermissions(strapi, roles[ROLES.ADMIN].id, [
    ...AUTHENTICATED_ACTIONS,
    ...ADMIN_EXTRA_ACTIONS,
  ]);
  await grantPermissions(strapi, roles[ROLES.CONTENT_MANAGER].id, [
    ...AUTHENTICATED_ACTIONS,
    ...CONTENT_MANAGER_ACTIONS,
  ]);
  await grantPermissions(strapi, roles[ROLES.INSTRUCTOR].id, [
    ...AUTHENTICATED_ACTIONS,
    ...INSTRUCTOR_ACTIONS,
  ]);

  const pluginStore = strapi.store({ type: 'plugin', name: 'users-permissions' });
  const advanced = ((await pluginStore.get({ key: 'advanced' })) as Record<string, unknown>) || {};
  await pluginStore.set({
    key: 'advanced',
    value: {
      ...advanced,
      default_role: 'authenticated',
      allow_register: true,
      email_confirmation: false,
    },
  });

  if (process.env.SEED_DEMO === 'true') {
    const adminUser = await ensureUser(strapi, {
      username: 'admin',
      email: 'admin@lms.local',
      password: 'Admin123!',
      roleId: roles[ROLES.ADMIN].id,
    });
    await ensureUser(strapi, {
      username: 'contentmanager',
      email: 'cm@lms.local',
      password: 'Cm123456!',
      roleId: roles[ROLES.CONTENT_MANAGER].id,
    });
    const instructor = await ensureUser(strapi, {
      username: 'instructor',
      email: 'instructor@lms.local',
      password: 'Instructor123!',
      roleId: roles[ROLES.INSTRUCTOR].id,
    });
    await ensureUser(strapi, {
      username: 'student',
      email: 'student@lms.local',
      password: 'Student123!',
      roleId: roles[ROLES.STUDENT].id,
    });

    const existingCourse = await strapi.db.query('api::course.course').findOne({
      where: { slug: 'intro-to-web-dev' },
    });
    if (!existingCourse) {
      const course = await strapi.db.query('api::course.course').create({
        data: {
          title: 'Intro to Web Dev',
          description: 'Learn HTML, CSS, and JavaScript fundamentals.',
          slug: 'intro-to-web-dev',
          instructor: instructor.id,
          publishedAt: new Date(),
        },
      });

      const lesson1 = await strapi.db.query('api::lesson.lesson').create({
        data: {
          title: 'HTML Basics',
          content: '<p>Learn HTML structure and tags.</p>',
          order: 1,
          course: course.id,
        },
      });
      await strapi.db.query('api::lesson.lesson').create({
        data: {
          title: 'CSS Fundamentals',
          content: '<p>Style your pages with CSS.</p>',
          order: 2,
          course: course.id,
        },
      });

      await strapi.db.query('api::quiz.quiz').create({
        data: {
          title: 'HTML Quiz',
          course: course.id,
          questions: [
            {
              id: 'q1',
              question: 'What does HTML stand for?',
              options: [
                'Hyper Text Markup Language',
                'High Tech Modern Language',
                'Home Tool Markup Language',
              ],
              correctIndex: 0,
            },
            {
              id: 'q2',
              question: 'Which tag is used for the largest heading?',
              options: ['<h6>', '<h1>', '<head>'],
              correctIndex: 1,
            },
          ],
        },
      });

      await strapi.db.query('api::blog-post.blog-post').create({
        data: {
          title: 'Welcome to the LMS',
          body: '<p>This is a demo blog post for the junior SWE project.</p>',
          author: adminUser.id,
          publishedAt: new Date(),
        },
      });

      void lesson1;
    }
  }
}
